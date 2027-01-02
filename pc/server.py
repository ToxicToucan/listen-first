"""
Reads aloud for the app on the phone. The phone sends a line of text, and gets back the sound and the
moment of every word while it is still being made. The text stays between this PC and the phone.

    python server.py            starts it, and shows a code for the phone to scan
    python server.py --no-page  starts it without opening the page with the code
"""

import argparse
import hmac
import json
import os
import queue
import secrets
import select
import socket
import struct
import sys
import threading
import time
import traceback
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from ipaddress import ip_address, ip_network
from pathlib import Path
from urllib.parse import parse_qs, quote, urlencode, urlsplit

os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")
here = Path(__file__).parent
PORT = 8765
RATE = 24000
LONGEST = 4000  # Letters in one line. The app sends sentences.
LARGEST = 200_000_000  # Bytes of one file for the phone.
APP_LINK = "altervox"  # The same as `scheme` in the app's app.json.


class Settings:
    """The key that the phone needs, and the voice that is made ready first. Kept beside this file."""

    def __init__(self, path):
        self.path = path
        try:
            self.saved = json.loads(path.read_text("utf-8"))
        except (OSError, ValueError):
            self.saved = {}
        if not self.saved.get("key"):
            self.set("key", secrets.token_urlsafe(24))

    def set(self, name, value):
        if self.saved.get(name) == value:
            return
        self.saved[name] = value
        self.path.write_text(json.dumps(self.saved, indent=2), "utf-8")


class Waiting:
    """Files for the phone. They stay in a folder on this PC until the phone took them."""

    def __init__(self, folder):
        self.folder = folder

    def list(self):
        found = []
        for one in self.folder.glob("*.json"):
            try:
                said = json.loads(one.read_text("utf-8"))
                size = one.with_suffix(".bin").stat().st_size
                found.append({"id": one.stem, "name": str(said["name"]), "at": said["at"], "size": size})
            except (OSError, ValueError, KeyError, TypeError):
                pass  # Half of it is written, or it was just taken.
        return sorted(found, key=lambda one: one["at"])

    def find(self, name):
        """The file with this ID. Only IDs from the list count, so nothing else on this PC can be asked for."""
        known = {one["id"] for one in self.list()}
        return self.folder / f"{name}.bin" if name in known else None

    def add(self, name, source, size):
        self.folder.mkdir(exist_ok=True)
        one = self.folder / secrets.token_hex(8)
        part = one.with_suffix(".part")
        try:
            with part.open("wb") as file:
                while size > 0:
                    piece = source.read(min(size, 1 << 20))
                    if not piece:
                        raise ConnectionError("It stopped in the middle.")
                    file.write(piece)
                    size -= len(piece)
            part.replace(one.with_suffix(".bin"))
        finally:
            part.unlink(missing_ok=True)
        one.with_suffix(".json").write_text(json.dumps({"name": name, "at": time.time()}), "utf-8")

    def drop(self, file):
        file.with_suffix(".json").unlink(missing_ok=True)
        file.unlink(missing_ok=True)


class Studio:
    """Opens voices when they are needed, and lets one line be made at a time."""

    def __init__(self, families):
        self.families = families
        self.open = {}
        self.warm = set()
        self.lock = threading.Lock()
        self.state = "Getting the voice ready…"

    def list(self):
        return [
            {"id": f"{family}/{one}", "name": name, "accent": accent, "group": group, "family": kind.name}
            for family, kind in self.families.items()
            for one, (name, accent, group) in kind.speakers.items()
        ]

    def knows(self, voice):
        family, _, speaker = voice.partition("/")
        return family in self.families and speaker in self.families[family].speakers

    def _ready(self, voice):
        family, _, speaker = voice.partition("/")
        if family not in self.open:
            self.open[family] = self.families[family]()
        if voice not in self.warm:
            # The first line of a voice is slow, so it says one that nobody hears.
            self.open[family].warm(speaker)
            self.warm.add(voice)
        return self.open[family], speaker

    def prepare(self, voice):
        try:
            with self.lock:
                self._ready(voice)
            self.state = "Ready"
        except Exception as error:
            traceback.print_exc()
            self.state = f"The voice didn’t start: {error}"

    def say(self, text, voice, is_over):
        """Gives the pieces of a line. They are made on a thread of their own, so a phone that went out of reach
        in the middle of one doesn't keep the next one waiting until its connection is given up."""
        made = queue.SimpleQueue()
        left = threading.Event()

        def make():
            try:
                with self.lock:
                    is_unwanted = lambda: left.is_set() or is_over()
                    if not is_unwanted():
                        speaking, speaker = self._ready(voice)
                        self.state = "Ready"
                        for piece in speaking.say(text, speaker, is_unwanted):
                            if left.is_set():
                                break
                            made.put(piece)
                made.put(None)
            except Exception as error:
                made.put(error)

        threading.Thread(target=make, daemon=True).start()
        try:
            while (piece := made.get()) is not None:
                if isinstance(piece, Exception):
                    raise piece
                yield piece
        finally:
            left.set()


def is_far(address):
    """Addresses that Tailscale gives. They lead here from anywhere, but only for the owner's own devices."""
    return ip_address(address) in ip_network("100.64.0.0/10")


def tailscale():
    """This PC's address in Tailscale. Asking the system which way it would go there needs no Tailscale program."""
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as probe:
            probe.connect(("100.100.100.100", 9))  # Tailscale's own address. Nothing is sent.
            mine = probe.getsockname()[0]
            return [mine] if is_far(mine) else []
    except OSError:
        return []


def addresses():
    """Where the phone can find this PC. The one that leads to the router comes first, and Tailscale's last."""
    found = []
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as probe:
            probe.connect(("192.0.2.1", 9))  # An address for examples. Nothing is sent.
            found.append(probe.getsockname()[0])
    except OSError:
        pass
    try:
        found += [info[4][0] for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET)]
    except OSError:
        pass
    # The name still works after the router gives the PC another number.
    found = [one for one in dict.fromkeys(found) if not one.startswith(("127.", "169.254."))]
    near = [one for one in found if not is_far(one)]
    far = tailscale() or [one for one in found if is_far(one)][:1]
    return near[:4] + [f"{socket.gethostname().lower()}.local"] + far


def as_bytes(kind, value):
    """One piece of the answer: a letter for what it is, its length, and then the piece."""
    if kind == "sound":
        import numpy as np

        body = (np.clip(value, -1, 1) * 32767).astype("<i2").tobytes()
        return b"S" + struct.pack("<I", len(body)) + body
    body = json.dumps(value).encode()
    return {"words": b"W", "end": b"E", "problem": b"P"}[kind] + struct.pack("<I", len(body)) + body


def handler(studio, settings, waiting, port, own=False):
    """`port` is where the phone asks. `own` is for the second door, which only this PC itself can use."""

    class Handler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"
        timeout = 60

        def log_message(self, *_):
            pass  # The lines are the reader's own words, so nothing is written down.

        def setup(self):
            super().setup()
            # Small pieces go out at once.
            self.connection.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)

        def answer(self, status, body, kind="application/json"):
            data = body if isinstance(body, bytes) else json.dumps(body).encode()
            self.send_response(status)
            self.send_header("Content-Type", kind)
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-store")
            self.allow_app()
            self.end_headers()
            self.wfile.write(data)

        def allow_app(self):
            # A browser asks before it lets a page read this. Without the key there is nothing to read.
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Access-Control-Allow-Headers", "Authorization, Content-Type")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, DELETE")

        def do_OPTIONS(self):
            self.send_response(204)
            self.allow_app()
            self.send_header("Content-Length", "0")
            self.end_headers()

        def has_key(self):
            given = self.headers.get("Authorization", "").removeprefix("Bearer ")
            return hmac.compare_digest(given.encode(), settings.saved["key"].encode())

        def do_GET(self):
            if self.path == "/":
                return self.page()
            if self.path == "/voices":
                if not self.has_key():
                    return self.answer(401, {"problem": "key"})
                chosen = settings.saved.get("voice")
                return self.answer(200, {"voices": studio.list(), "voice": chosen, "state": studio.state, "name": socket.gethostname(), "waiting": len(waiting.list())})
            if self.path.startswith("/waiting"):
                if not self.has_key():
                    return self.answer(401, {"problem": "key"})
                if self.path == "/waiting":
                    return self.answer(200, {"files": waiting.list()})
                file = waiting.find(self.path.removeprefix("/waiting/"))
                return self.give(file) if file else self.answer(404, {"problem": "unknown"})
            self.answer(404, {"problem": "unknown"})

        def give(self, file):
            """Sends a file in pieces, so a long one doesn't fill the memory."""
            with file.open("rb") as source:
                self.send_response(200)
                self.send_header("Content-Type", "application/octet-stream")
                self.send_header("Content-Length", str(os.fstat(source.fileno()).st_size))
                self.send_header("Cache-Control", "no-store")
                self.allow_app()
                self.end_headers()
                while piece := source.read(1 << 20):
                    self.wfile.write(piece)

        def do_DELETE(self):
            if not self.has_key():
                return self.answer(401, {"problem": "key"})
            file = waiting.find(self.path.removeprefix("/waiting/"))
            if file:
                waiting.drop(file)
            self.answer(200, {})

        def keep(self, size):
            """A file or a text from the page on this PC. It waits for the phone."""
            name = (parse_qs(urlsplit(self.path).query).get("name") or [""])[0]
            name = "".join(one for one in name if one.isprintable() and one not in '\\/:*?"<>|')[-120:]
            if size > LARGEST or size < 1 or not name:
                self.close_connection = True
                return self.answer(413 if size > LARGEST else 400, {"problem": "file"})
            waiting.add(name, self.rfile, size)
            self.answer(200, {"files": waiting.list()})

        def page(self):
            """The code for the phone. It has the key in it, so only this PC itself gets to see it.

            It has a door of its own. What comes through Tailscale looks like it comes from this PC, so the
            door of the phone can't tell the two apart.
            """
            here_only = self.server.server_address[1]
            if not own or self.headers.get("Host") not in {f"127.0.0.1:{here_only}", f"localhost:{here_only}"}:
                return self.answer(403, {"problem": "Open this page on the PC itself."})
            import segno

            at = addresses()
            link = f"{APP_LINK}://pc?" + urlencode(
                {"at": ",".join(at), "port": port, "key": settings.saved["key"]}, quote_via=quote
            )
            code = segno.make(link, error="m").svg_inline(omitsize=True, border=3, dark="#15151c", light="#ffffff")
            page = (here / "page.html").read_text("utf-8")
            where = (
                "Turn Tailscale on in the iPhone. Then this works at home and away."
                if any(is_far(one) for one in at if one[0].isdigit())
                else "Put the iPhone on the same Wi-Fi as this PC."
            )
            state = studio.state.replace("&", "&amp;").replace("<", "&lt;")
            text = page.replace("{{code}}", code).replace("{{link}}", link.replace("&", "&amp;")).replace("{{state}}", state).replace("{{where}}", where).replace("{{key}}", settings.saved["key"]).replace("{{largest}}", str(LARGEST))
            self.answer(200, text.encode(), "text/html; charset=utf-8")

        def do_POST(self):
            size = int(self.headers.get("Content-Length") or 0)
            if not self.has_key():
                self.close_connection = True
                return self.answer(401, {"problem": "key"})
            if self.path.startswith("/waiting?"):
                return self.keep(size)
            if size > 100_000:
                self.close_connection = True
                return self.answer(413, {"problem": "long"})
            try:
                asked = json.loads(self.rfile.read(size))
                voice, text = str(asked["voice"]), str(asked.get("text", ""))
            except (ValueError, KeyError, TypeError):
                return self.answer(400, {"problem": "unclear"})
            if not studio.knows(voice):
                return self.answer(404, {"problem": "voice"})
            if self.path == "/prepare":
                settings.set("voice", voice)
                threading.Thread(target=studio.prepare, args=(voice,), daemon=True).start()
                return self.answer(202, {})
            if self.path != "/say" or not text.strip() or len(text) > LONGEST:
                return self.answer(400, {"problem": "text"})
            self.say(text, voice)

        def is_gone(self):
            """True once the phone hung up, such as after a jump. Then the line isn't finished."""
            try:
                ready, _, _ = select.select([self.connection], [], [], 0)
                return bool(ready) and self.connection.recv(1, socket.MSG_PEEK) == b""
            except OSError:
                return True

        def say(self, text, voice):
            self.send_response(200)
            self.send_header("Content-Type", "application/octet-stream")
            self.send_header("Transfer-Encoding", "chunked")
            self.send_header("Cache-Control", "no-store")
            self.allow_app()
            self.end_headers()

            def send(kind, value):
                data = as_bytes(kind, value)
                self.wfile.write(b"%X\r\n" % len(data) + data + b"\r\n")

            try:
                for kind, value in studio.say(text, voice, self.is_gone):
                    send(kind, value)
                send("end", {})
                self.wfile.write(b"0\r\n\r\n")
            except (ConnectionError, TimeoutError):
                self.close_connection = True
            except Exception as error:
                traceback.print_exc()
                self.close_connection = True
                try:
                    send("problem", {"text": str(error)[:200]})
                    self.wfile.write(b"0\r\n\r\n")
                except OSError:
                    pass

    return Handler


class Server(ThreadingHTTPServer):
    daemon_threads = True
    # On Windows this would let two copies run on one port, and the phone would reach either.
    allow_reuse_address = sys.platform != "win32"

    def handle_error(self, *_):
        if not isinstance(sys.exc_info()[1], (ConnectionError, TimeoutError)):
            traceback.print_exc()


def main():
    ask = argparse.ArgumentParser()
    ask.add_argument("--no-page", action="store_true")
    ask.add_argument("--port", type=int, default=PORT)
    ask.add_argument("--settings", type=Path, default=here / "settings.json")
    asked = ask.parse_args()
    settings = Settings(asked.settings)
    print("Opening the voices. The first time they are downloaded, which can take some minutes.", flush=True)
    from voices import device, families

    studio = Studio(families)
    waiting = Waiting(asked.settings.parent / "waiting")
    try:
        server = Server(("0.0.0.0", asked.port), handler(studio, settings, waiting, asked.port))
    except OSError:
        sys.exit(f"Port {asked.port} is taken. Is the voice server open in another window?")
    print("Runs on the " + ("graphics card." if device == "cuda" else "processor."), flush=True)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    of_page = handler(studio, settings, waiting, asked.port, own=True)
    try:
        own = Server(("127.0.0.1", asked.port + 1), of_page)
    except OSError:
        own = Server(("127.0.0.1", 0), of_page)  # Any port that is free.
    threading.Thread(target=own.serve_forever, daemon=True).start()
    page = f"http://127.0.0.1:{own.server_address[1]}/"
    print(f"To connect a phone, open {page} on this PC. Close this window to stop.", flush=True)
    if not asked.no_page:
        webbrowser.open(page)
    voice = settings.saved.get("voice")
    studio.prepare(voice if voice and studio.knows(voice) else "pocket/vera")
    print(studio.state, flush=True)
    try:
        while True:
            time.sleep(3600)
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
