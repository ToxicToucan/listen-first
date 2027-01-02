"""Taps through the built app on a simulator: python3 scripts/tour.py "Alter Vox.app"

It pastes, listens with the iPhone's voice, gets Kokoro, Phonon and Pokka, listens with those, and opens PDFs and a photo.
Screens go to `screens`. It needs idb, which .github/workflows/iphone.yml installs.
"""

import json
import os
import plistlib
import re
import shutil
import sqlite3
import subprocess
import sys
import time
import traceback
import zipfile
from pathlib import Path

app = Path(sys.argv[1])
model = os.environ.get("TOUR_DEVICE") or "iPhone Duo"
samples = Path(__file__).parent / "samples"
# Only the checks with this in their names, to try one part again. All when it is empty.
only = os.environ.get("ONLY", "")
out = Path("screens")
out.mkdir(exist_ok=True)
info = plistlib.loads((app / "Info.plist").read_bytes())
bundle = info["CFBundleIdentifier"]
failures = []


def run(*command, timeout=60, text=None):
    try:
        done = subprocess.run([*map(str, command)], capture_output=True, text=True, timeout=timeout, input=text)
    except subprocess.TimeoutExpired:
        print("timed out:", *command[:5])
        return ""
    if done.returncode:
        print("failed:", *command[:5], done.stderr[-400:].strip(), flush=True)
    return done.stdout


# The first answer of a new Mac can take minutes.
listed = run("xcrun", "simctl", "list", "devices", "available", "-j", timeout=400)
phones = [d for group in json.loads(listed)["devices"].values() for d in group]
udid = ([d for d in phones if d["name"] == model] or [d for d in phones if d["name"].startswith("iPhone")])[-1]["udid"]


def simctl(action, *rest, **options):
    return run("xcrun", "simctl", action, udid, *rest, **options)


def ui(*command):
    return run("idb", "ui", *command, "--udid", udid)


def elements():
    said = ui("describe-all")
    try:
        return [(e["AXLabel"], e["frame"]) for e in json.loads(said[said.index("[") :]) if e.get("AXLabel")]
    except ValueError:
        return []


def find(label):
    on = elements()
    for matches in (str.__eq__, str.startswith, str.__contains__):
        if hits := [frame for name, frame in on if matches(name, label)]:
            return hits[-1]
    return None


def expect(label, seconds=15):
    end = time.time() + seconds
    while True:
        if frame := find(label):
            return frame
        if time.time() > end:
            raise AssertionError(f"“{label}” never showed. On screen: {[name[:60] for name, _ in elements()][:40]}")
        time.sleep(0.4)


def tap(label, seconds=15):
    frame = expect(label, seconds)
    ui("tap", int(frame["x"] + frame["width"] / 2), int(frame["y"] + frame["height"] / 2))
    time.sleep(1)


def translate():
    """On iPhone Duo there is a tab for it under the clock, and no key."""
    expect("Speed ")
    tap("Translate this sentence" if find("Translate this sentence") else "Translate")
    # The view is remembered, also from a check that failed.
    tap("One sentence")


def tap_word(word):
    """In the box on top. Literal has it too, but that can be under the bar that plays."""
    expect(word)
    frame = next(frame for label, frame in elements() if label == word)
    ui("tap", int(frame["x"] + frame["width"] / 2), int(frame["y"] + frame["height"] / 2))
    time.sleep(1)


def stop():
    """Quiet again. The sentence can also end by itself between looking and tapping."""
    if frame := find("Stop"):
        ui("tap", int(frame["x"] + frame["width"] / 2), int(frame["y"] + frame["height"] / 2))
        time.sleep(1)
        # It was over already, and the tap started it.
        if frame := find("Stop"):
            ui("tap", int(frame["x"] + frame["width"] / 2), int(frame["y"] + frame["height"] / 2))
            time.sleep(1)


def quiet():
    """Pauses, unless the text ended by itself between looking and tapping."""
    if frame := find("Pause"):
        ui("tap", int(frame["x"] + frame["width"] / 2), int(frame["y"] + frame["height"] / 2))
        time.sleep(1)


def home():
    """Back to the first page. A key that still slides in is missed, so it looks after each tap."""
    for _ in range(8):
        if find("Write something to hear"):
            return
        if frame := find("Back"):
            ui("tap", int(frame["x"] + frame["width"] / 2), int(frame["y"] + frame["height"] / 2))
        time.sleep(2)
    expect("Write something to hear")


def write(text, isGoing=False):
    """Types where the keyboard is, and taps its Go key when asked."""
    for at in range(0, len(text), 4):  # Faster than any thumb can, letters get lost on a slow Mac.
        ui("text", text[at : at + 4])
        time.sleep(0.5)
    if isGoing:
        ui("key", "40")
    time.sleep(1)


def scroll_to(label, times=8):
    """Brings a row of a long page into view."""
    for _ in range(times):
        height = max((f["height"] for _, f in elements()), default=800)
        frame = find(label)
        if frame and frame["y"] + frame["height"] < height - 20:
            return
        ui("swipe", 120, int(height * 0.7), 120, int(height * 0.4), "--duration", "0.4")
        time.sleep(1)


def get_voice(name, engine, group):
    """Taps a voice on the page of voices, and waits until its download is there and it is picked."""
    tap("Settings")
    tap("Voice:")
    expect(f"{group}, ")
    if not find(f"Hear {name}"):
        scroll_to(f"{group}, ")
        tap(f"{group}, ")
    scroll_to(f"{name}, {engine}")
    shot(f"voices-before-{name}")
    tap(f"Hear {name}")
    print(f"The key of {name} says Stop meanwhile: {bool(find(f'Stop {name}'))}", flush=True)
    tap(f"{name}, {engine}")
    began = time.time()
    # A favorite also says who it is, such as "Hugh, Phonon, British man". While it loads there is a dot and more.
    there = re.compile(rf"{name}, {engine}(, \w+ \w+)?")
    while not any(there.fullmatch(label) for label, _ in elements()):
        assert time.time() - began < 420, f"still: {[label[:80] for label, _ in elements()][:20]}"
        time.sleep(3)
    print(f"{engine} was there after {time.time() - began:.0f} s", flush=True)
    shot(f"voices-with-{name}")


def hold(x, y):
    ui("tap", int(x), int(y), "--duration", "1.2")
    time.sleep(1.5)


def shot(name):
    done = subprocess.run(["xcrun", "simctl", "io", udid, "screenshot", str(out / f"{name}.png")], capture_output=True, text=True)
    # iPhone Duo has two screens, and simctl wants to be told which one.
    for display in sorted(set(re.findall(r"--display=\d+", done.stderr + done.stdout))) if done.returncode else []:
        run("xcrun", "simctl", "io", udid, "screenshot", display, out / f"{name}-{display[-1]}.png")


def check(name):
    def wrap(go):
        # Translate and the words are only there with the extras on.
        if only and name not in ("Opens", "Switches the extras on") and not re.search(only, name):
            return
        began = time.time()
        try:
            if find("Close the browser"):
                tap("Close the browser")
            for _ in range(3):  # Each starts on Home, so one that fails doesn't stop the next.
                if name.startswith("Goes back") or not find("Back"):
                    break
                for _ in range(6):  # On a page that is scrolled down, the key is above the screen.
                    if (find("Back") or {"y": 1})["y"] > 0:
                        break
                    ui("swipe", 120, 200, 120, 600, "--duration", "0.2")
                    time.sleep(1)
                if find("Back"):  # A page that was still going away is gone by now.
                    tap("Back")
            go()
            print(f"✓ {name} ({time.time() - began:.0f} s)", flush=True)
        except Exception as error:
            failures.append(name)
            print(f"::error title={name}::{error}", flush=True)
            traceback.print_exc()
            shot(f"failed-{len(failures)}")

    return wrap


def listen(seconds, name):
    """Waits for the first word, then watches the light and keeps a few screens."""
    began = time.time()
    # However long the arrows skip, so one check that stops halfway doesn't fail all after it.
    expect(" seconds", 40)
    while find("Getting the voice"):
        assert time.time() - began < 60, "the voice never came"
        time.sleep(0.1)
    print(f"{name}: first word after about {time.time() - began:.1f} s", flush=True)
    for number in range(seconds):
        shot(f"{name}-{number}")
        time.sleep(0.6)
    said = [label for label, _ in elements() if "%" in label or "answer" in label or "No voice" in label]
    print(f"{name}: {said}", flush=True)
    return said


def paste(text):
    simctl("pbcopy", text=text)
    tap("Paste")
    time.sleep(1)
    if find("Allow Paste"):
        tap("Allow Paste")


def share(file, name, times=1):
    """Leaves a file where the share sheet puts it, once or as several pages, and comes back to the app."""
    home = Path(simctl("get_app_container", bundle, "data").strip())
    parcel = home / "Library/Caches/shared" / f"tour-{int(time.time())}"
    parcel.mkdir(parents=True)
    shutil.copy(file, parcel / file.name)
    (parcel / "item.json").write_text(json.dumps({"files": [{"file": file.name, "name": name}] * times, "at": time.time()}))
    simctl("terminate", bundle)
    simctl("launch", bundle)


story = (
    "The last lamp on Gull Point\n\nNobody at Gull Point calls it a lighthouse. It is the lamp, and Orla Finch has "
    "wound its clockwork every evening for 31 years.\n\nThe crank takes two hundred turns. She counts them out loud, "
    "because the year she stopped counting was the year she forgot."
) + "\n\nThe wind turned in the night, and the lamp went round. Nobody saw a ship, and nobody slept." * 25
# Long, because a slow Mac needs half a minute for a few taps, and what has ended can't be paused.

lesson = (
    "La lampe de Gull Point\n\nPersonne n'appelle cela un phare. C'est la lampe, et Orla remonte son horloge chaque soir "
    "depuis 31 ans. Le billet coûte 3,50 € et la visite commence à 14h30.\n\nElle compte les tours à voix haute, parce que "
    "l'année où elle a cessé de compter, elle a oublié. Le vent se lève sur le port, et tout le monde rentre à la maison."
)

# A Mac that just started can take minutes for this.
simctl("bootstatus", "-b", timeout=400)
for _ in range(4):
    simctl("install", app, timeout=300)
    if simctl("get_app_container", bundle, "data"):
        break
    time.sleep(10)
else:
    sys.exit("The app could not be installed.")
for attempt in range(6):
    if simctl("launch", bundle, timeout=120):
        break
    if attempt % 2:  # A simulator that answers nothing twice only comes back after a new start.
        run("xcrun", "simctl", "shutdown", udid, timeout=120)
        run("xcrun", "simctl", "bootstatus", udid, "-b", timeout=400)
    time.sleep(10)
else:
    sys.exit("The simulator never started the app, so nothing was checked.")


@check("Opens")
def _():
    expect("Paste", 120)
    shot("home")
    ui("button", "HOME")
    time.sleep(3)
    shot("icon")
    run("xcrun", "simctl", "launch", udid, bundle)
    expect("Paste", 60)


@check("Pastes and reads with the iPhone's voice")
def _():
    paste(story)
    said = listen(3, "iphone-voice")
    assert not any("No voice" in one for one in said), "it stayed quiet"


@check("Gets Kokoro")
def _():
    get_voice("Emma", "Kokoro", "British women")


@check("Reads with Kokoro")
def _():
    paste(story)
    said = listen(14, "kokoro")
    assert any("Emma" in one for one in said), "another voice stood in"


@check("Goes back five seconds and on")
def _():
    tap("Pause")
    shot("paused")
    tap("Back 5 seconds")
    shot("paused-back")
    tap("Play")
    listen(1, "again")
    tap("Pause")


@check("Opens speed, timer and skips")
def _():
    paste(story)
    listen(1, "before-choices")
    tap("Speed 1, sleep timer")
    tap("Stop after 15 minutes")
    tap("Skip 15 seconds")
    expect("Forward 15 seconds")
    assert any("% · stops in 15 min" in label for label, _ in elements()), "the bar doesn't tell of the timer"
    shot("choices")
    tap("Skip 5 seconds")
    tap("Off")
    tap("Speed 1, sleep timer")
    tap("Pause")


@check("Goes on when Shortcuts ask for it")
def _():
    simctl("openurl", "altervox://go-on")
    for _ in range(10):  # iOS asks first, and on a slow Mac only after a while.
        if find("Open in"):
            tap("Open")
            break
        time.sleep(1)
    listen(1, "go-on")
    tap("Pause")


@check("Adds a section")
def _():
    paste("The first part is here.")
    tap("Add to the end of this")
    paste("A second paste comes here. It waits for its turn.")
    expect("Delete section 2")
    shot("section")
    tap("Back")


@check("Keeps a mark, and lets a paste wait")
def _():
    paste("The first text has one sentence for the mark, and it is long enough to hear while another one comes in.")
    tap("Mark this line")
    tap("Find, marks and contents")
    expect("Write a note on it")
    shot("find")
    tap("Back")
    tap("Back")


@check("Goes far into a long text")
def _():
    paste("\n\n".join(f"# Chapter {n}\n\nThis is where chapter {n} starts.\n\n" + "\n\n".join(["The lamp turned all night."] * 6) for n in range(1, 31)))
    tap("Pause", 40)
    tap("Find, marks and contents")
    tap("Words in this text")
    time.sleep(3)
    write("c")  # The keyboard changes from capitals to small letters after it, and isn't listening meanwhile.
    time.sleep(3)
    write("hapter 27")
    tap("Read from: ")
    time.sleep(2)
    shot("far")
    expect("This is where chapter 27 starts")
    tap("Pause")
    for _ in range(4):  # What is above it comes in on the way up.
        ui("swipe", 120, 300, 120, 650, "--duration", "0.3")
        time.sleep(1)
    shot("far-up")
    assert any(re.search(r"chapter 2[56]", label) for label, _ in elements()), "nothing came above it"


@check("Reads a PDF at once")
def _():
    share(samples / "plain.pdf", "Plain page.pdf")
    listen(3, "pdf")


@check("Gets a PDF behind a link")
def _():
    paste("https://raw.githubusercontent.com/ToxicToucan/listen-first/main/scripts/samples/plain.pdf")
    listen(3, "pdf-link")


@check("Reads a scan that has a line of its own")
def _():
    share(samples / "scan.pdf", "Scan.pdf")
    tap("Text", 60)  # The app starts again first, which takes a slow Mac a while.
    expect("The harbor stays quiet")
    listen(1, "scan")


@check("Asks for the order of columns")
def _():
    share(samples / "columns.pdf", "Two columns.pdf")
    expect("Column, not read", 30)
    tap("Guess for me")
    shot("columns")
    boxes = [name for name, _ in elements() if name.startswith("Column")]
    assert len(boxes) == 3, f"a heading and two columns came out as {boxes}"
    tap("Listen")
    listen(3, "columns-read")


@check("Reads a photo")
def _():
    photo = Path("photo.png").absolute()
    run("sips", "-s", "format", "png", "-Z", 2000, samples / "plain.pdf", "--out", photo)
    share(photo, "Photo.png")
    listen(3, "photo")


@check("Gets Phonon")
def _():
    get_voice("Hugh", "Phonon", "British men")


@check("Reads with Phonon")
def _():
    paste(story)
    said = listen(14, "phonon")
    assert any("Hugh" in one for one in said), "another voice stood in"


@check("Gets Pokka")
def _():
    get_voice("Clara", "Pokka", "British women")


@check("Reads with Pokka")
def _():
    paste(story)
    said = listen(6, "pokka")
    assert any("Clara" in one for one in said), "another voice stood in"


@check("Picks a French voice")
def _():
    get_voice("Marcel", "Pokka", "French men")


@check("Reads French with a French voice")
def _():
    paste(lesson)
    # The text is short, and once it has ended the bar no longer names the voice.
    said = listen(4, "french")
    assert any("Marcel" in one for one in said), "another voice stood in"


@check("Picks Reaper Dramatic, which has pauses of its own")
def _():
    get_voice("Reaper Dramatic", "Pokka", "British men")


@check("Reads with Reaper Dramatic")
def _():
    paste(story)
    said = listen(8, "reaper")
    assert any("Reaper Dramatic" in one for one in said), "another voice stood in"


def voice_file():
    """A voice file as a player could have one: a French man of Pokka's who has to speak English, with calm pauses."""
    source = (Path(__file__).parent.parent / "app/assets/voices/pokka/fr-m1.bin").read_bytes()
    size = int.from_bytes(source[:8], "little")
    head = json.loads(source[8 : 8 + size])
    head["__metadata__"] = {
        "name": "Test voice", "accent": "en-GB", "temperature": "0.25", "low_cut_hz": "62", "low_cut_order": "3",
        "low_shelf_hz": "135", "low_shelf_db": "-3", "pause_comma": "0.25", "pause_comma_most": "0.40",
        "pause_stop": "0.75", "pause_stop_most": "1.00",
    }  # fmt: skip
    said = json.dumps(head).encode()
    file = Path("test-voice.safetensors")
    file.write_bytes(len(said).to_bytes(8, "little") + said + source[8 + size :])
    return file


@check("Adds a voice from a file")
def _():
    share(voice_file(), "Test voice.safetensors")
    tap("Settings")
    expect("Voice: Test voice", 60)
    tap("Voice:")
    scroll_to("Test voice, Pokka")
    shot("own-voice")
    tap("Change Test voice")
    if find("Continue"):  # What a new iPhone says about its keyboard.
        tap("Continue")
    assert expect("Name of the voice")["y"] < 560, "the keyboard covers the name"
    shot("own-voice-change")
    tap("Keep the name")


@check("Reads with a voice from a file")
def _():
    paste(story)
    said = listen(8, "own")
    assert any("Test voice" in one for one in said), "another voice stood in"


@check("Selects a word the iPhone's way")
def _():
    paste(story)
    listen(1, "before-hold")
    tap("Pause")
    time.sleep(2)  # The page may still be moving along with the voice.
    frame = expect("Nobody at Gull Point calls")
    hold(frame["x"] + 30, frame["y"] + 12)
    shot("held")
    expect("Let go")
    expect("“Nobody”")
    # Apple's own menu, or the page only has ours.
    print("menu:", [label for label, _ in elements() if label in ("Copy", "Look Up", "Translate", "Select All", "Share…")], flush=True)
    tap("Let go")


@check("Switches the extras on")
def _():
    tap("Settings")
    scroll_to("Extras:")
    tap("Extras:")
    time.sleep(3)  # A key that still slides in is missed.
    tap("French on", 60)
    if not find("My words"):
        tap("French on")
    expect("My words")
    for name in ("Say it like this", "Send to other apps"):
        scroll_to(f"{name} on")
        tap(f"{name} on")
    shot("extras")
    tap("Back")


@check("Opens a sentence to translate")
def _():
    paste(lesson)
    before = listen(1, "before-translate")
    translate()
    # A simulator has no translator, so its build has made-up sentences. Everything else is as on an iPhone.
    expect("Send to Google Translate")
    expect("Hear the English")
    print("translated:", [label[:90] for label, _ in elements()], flush=True)
    shot("translate")
    # A word opens its meanings, and a swipe down puts them away.
    word = next(label for label, _ in elements() if re.fullmatch(r"[\w'’]+, .+", label) and not label.startswith("Word"))
    tap(word)  # The first tap lights it in both languages, the second opens its meanings.
    shot("lit")
    assert not find("Keep "), "the first tap opened the meanings"
    tap("English under each word")
    shot("plain")
    tap("English under each word")
    tap(word)
    sheet = expect("Keep ")
    shot("meanings")
    print("meanings:", [label[:90] for label, _ in elements()], flush=True)
    tap("Keep ")
    expect("In your words")
    ui("swipe", int(sheet["x"] - 120), int(sheet["y"]), int(sheet["x"] - 120), int(sheet["y"] + 260), "--duration", "0.3")
    time.sleep(1.5)
    shot("meanings-away")
    assert not find("In your words"), "the swipe didn't put it away"
    for language in ("English", "French"):
        tap(f"Hear the {language}")
        time.sleep(1)
        for number in range(3):
            shot(f"heard-{language}-{number}")
        stop()
    tap("Speed 1")
    shot("both-speed")
    tap("0.75 times as fast")
    tap("Speed 0.75")
    tap("The next sentence")
    tap("Play the ")
    time.sleep(1)
    shot("both-bar")
    tap("Speed 0.75")
    tap("1 times as fast")
    tap("Speed 1")
    quiet()
    expect("Hear the English")
    ui("swipe", 200, 300, 200, 600, "--duration", "0.3")  # A long sentence may have moved the page.
    time.sleep(1)
    tap("Back")
    time.sleep(2)
    # The voice goes on. On a slow Mac it was through the whole text before Translate opened.
    # And at first its own voice sometimes says nothing at all.
    hasVoice = not any("No voice" in one for one in before)
    assert not hasVoice or find("Pause") or find("That was all of it"), "the voice didn't go on"
    quiet()


@check("Plays a recording beside its text")
def _():
    tap("Settings")
    scroll_to("Extras:")
    tap("Extras:")
    time.sleep(3)
    for name in ("Recordings", "Record yourself"):
        scroll_to(f"{name} on")
        tap(f"{name} on")
        time.sleep(0.5)
    tap("Back")
    # Long enough for what the simulator pretends to hear in it. See made-up-words.ts.
    sound = out / "port.aiff"
    run("say", "-o", sound, "The wind rises over the harbor. " * 8, timeout=120)
    share(sound, "Un episode.aiff")
    expect("Write it down", 30)
    expect("Un episode.aiff")
    shot("recording-page")
    scroll_to("Write it down")
    tap("Write it down")
    expect("Play the French", 30)
    shot("recording-open")
    tap("Play the French")
    for number in range(4):
        time.sleep(0.7)
        shot(f"recording-{number}")
    assert find("Pause") or find("3/3"), "the recording didn't play"
    quiet()


@check("Records a sentence")
def _():
    # The Mac may have no microphone. Then it has to say so, and everything else has to go on.
    simctl("privacy", "grant", "microphone", bundle)
    time.sleep(1)
    simctl("launch", bundle)
    paste("Le vent se lève sur le port.")
    listen(1, "before-record")
    translate()
    expect("Hear the French")
    scroll_to("Record yourself")
    tap("Record yourself")
    time.sleep(3)
    shot("record-on")
    print("recording:", [label[:90] for label, _ in elements()], flush=True)
    if find("Stop recording"):
        tap("Stop recording")
        time.sleep(4)
        shot("record-done")
        print("recorded:", [label[:90] for label, _ in elements()], flush=True)
        if find("Play the French, then"):
            tap("Play the French, then")
            time.sleep(1)
            shot("record-both")
            quiet()
    tap("Play the French")
    time.sleep(1.5)
    assert find("Pause"), "the voice says nothing after the microphone was on"
    quiet()


@check("Holds words of a translation, to play and loop them")
def _():
    paste("Orla remonte la lampe. Elle compte deux cents tours.")
    quiet()
    translate()
    expect("Hear the English")
    word = expect("remonte, ")
    hold(int(word["x"] + word["width"] / 2), int(word["y"] + word["height"] / 2))
    expect("Loop what is held")
    shot("held")
    tap("Hold the whole sentence")
    shot("held-sentence")
    tap("Loop what is held")
    for number in range(4):
        time.sleep(2)
        shot(f"held-loop-{number}")
    expect("Stop the loop")
    tap("Stop the loop")
    expect("Loop what is held")
    tap("Let go")
    english = [frame for label, frame in elements() if "Orla" in label][-1]
    print("english:", english, [label[:60] for label, _ in elements()], flush=True)
    hold(int(english["x"] + 16), int(english["y"] + 12))
    shot("held-english")
    if find("Let go"):
        tap("Let go")
    tap("The whole text")
    line = expect("Place in the text")
    y = int(line["y"] + line["height"] / 2)
    ui("swipe", int(line["x"] + 8), y, int(line["x"] + line["width"] * 0.7), y, "--duration", "0.6")
    time.sleep(1)
    shot("dragged")
    expect("French · 2/2")
    tap("Play the ")
    time.sleep(1)
    shot("dragged-plays")
    quiet()
    tap("To the start")
    expect("French · 1/2")
    tap("Back")
    quiet()


@check("Opens an expression to translate, with each of its words")
def _():
    paste("Un coup d'essai. Orla compte les tours, parce que le vent se lève.")
    listen(1, "before-expression")
    translate()
    expect("Hear the English")
    tap("coup d'essai, stroke of trial")
    shot("expression-lit")
    tap("coup d'essai, stroke of trial")
    expect("essai, trial, try")
    shot("expression")
    tap("essai, trial, try")
    expect("Back to coup d'essai")
    shot("expression-word")
    tap("Back to coup d'essai")
    expect("essai, trial, try")


@check("Opens the last text to translate from Home")
def _():
    paste(lesson)
    listen(1, "before-tab")
    translate()
    expect("Hear the English")
    tap("Back")
    time.sleep(1)
    quiet()
    tap("Back")
    expect("Write something to hear")
    shot("home-tab")
    tap("Translate")
    expect("sentence ")
    shot("tab")
    home()


@check("Translates the whole text")
def _():
    paste(lesson)
    listen(1, "before-whole")
    translate()
    tap("The whole text")
    expect("Close this box")
    shot("whole")
    for name in ("English", "French"):
        tap(f"{name} under each word")
    shot("whole-plain")
    for name in ("English", "French"):
        tap(f"{name} under each word")
    tap("Close this box")
    shot("whole-shut")
    tap("Open this box")
    for language in ("French", "English"):
        tap(f"Hear the {language} from here")
        for number in range(4):
            time.sleep(1.5)
            shot(f"whole-{language}-{number}")
        stop()
    tap("The next sentence")
    tap("Play the English")
    time.sleep(2)
    shot("whole-bar")
    tap("Pause")
    tap("Larger")
    time.sleep(1)
    # Any French word that is in view: what was scrolled away is in the list too.
    top, end = (expect(f"Hear the {language} from here")["y"] for language in ("French", "English"))
    frame = None
    for _ in range(10):  # A slow Mac is still scrolling to the new size.
        words = [f for label, f in elements() if re.fullmatch(r"[\w']{3,}", label) and top + 60 < f["y"] < end - 50]
        if words and words[len(words) // 2] == frame:
            break
        frame = words[len(words) // 2] if words else None
        time.sleep(1.5)
    ui("tap", int(frame["x"] + frame["width"] / 2), int(frame["y"] + frame["height"] / 2))
    time.sleep(1)
    shot("whole-lit")
    ui("tap", int(frame["x"] + frame["width"] / 2), int(frame["y"] + frame["height"] / 2))
    expect("Read on from here")
    shot("whole-meanings")
    tap("Read on from here")
    time.sleep(2)
    shot("whole-from-there")
    tap("Smaller")
    tap("One sentence")
    expect("Hear the English")
    shot("whole-to-one")
    tap("Back")
    expect("Find, marks and contents")
    # It goes on reading, unless the iPhone's voice wasn't there yet when this began.
    quiet()


@check("Practices a word that was kept")
def _():
    tap("My words")
    shot("words")
    tap("Show what it means")
    shot("words-shown")
    tap("Knew it")
    expect("One word")
    shot("words-after")
    tap("Look through the common words")
    tap("un, a, one")
    expect("Word 2 of")
    shot("common-word")
    tap("Back")
    tap("Back")
    tap("Back")


@check("Changes the name of a text, and finds a word in it")
def _():
    paste(story)
    listen(1, "before-name")
    tap("Pause")
    # The first is the key with the name, and the last is the text itself.
    frame = next(f for label, f in elements() if label.startswith("The last lamp"))
    ui("tap", int(frame["x"] + 40), int(frame["y"] + frame["height"] / 2))
    time.sleep(3)
    write(" two", isGoing=True)
    shot("named")
    print("name:", [label[:60] for label, _ in elements()][:6], flush=True)
    tap("Find, marks and contents")
    tap("Words in this text")
    time.sleep(3)  # The keyboard takes its time, and what is typed before it is there gets lost.
    write("crank")
    expect("Found 1")
    shot("found")
    tap("Read from: ")
    expect("Pause")
    tap("Pause")


@check("Reads a website from the browser")
def _():
    # Tells a site that is down apart from a mistake of ours.
    for site in ("https://example.com", "https://duckduckgo.com"):
        subprocess.run(["curl", "-sS", "-m", "20", "-o", "/dev/null", "-w", site + " %{http_code}\n", site])
    tap("Open a website")
    write("example.com", isGoing=True)
    time.sleep(20)  # What is on a website can't be seen from here, so the picture shows it and Listen proves it.
    shot("web")
    tap("Listen to this page")
    listen(1, "web-heard")
    tap("Pause")
    tap("Back")
    tap("Close the browser")


@check("Reads what was written, and changes it")
def _():
    tap("Write something to hear")
    write("My own words. ")
    shot("write")
    tap("Listen")
    listen(1, "write-heard")
    tap("Back")
    expect("Your text")
    tap("Back")


def make_deck(file):
    """Two cards of our own, as Anki 2.1 writes them: a table with Anki's own way to sort, which a phone doesn't have."""
    data = file.with_suffix(".db")
    data.unlink(missing_ok=True)
    db = sqlite3.connect(data)
    db.create_collation("unicase", lambda a, b: (a.lower() > b.lower()) - (a.lower() < b.lower()))
    db.executescript(
        "CREATE TABLE fields (ntid integer NOT NULL, ord integer NOT NULL, name text NOT NULL COLLATE unicase,"
        " config blob NOT NULL, PRIMARY KEY (ntid, ord)) WITHOUT ROWID;"
        "CREATE UNIQUE INDEX idx_fields_name_ntid ON fields (name, ntid);"
        "CREATE TABLE notes (id integer PRIMARY KEY, mid integer NOT NULL, flds text NOT NULL);"
    )
    db.executemany("INSERT INTO fields VALUES (1, ?, ?, '')", enumerate(["Word", "Definition"]))
    db.executemany("INSERT INTO notes VALUES (?, 1, ?)", [(1, "la lampe\x1flamp"), (2, "remonter\x1fto wind up")])
    db.commit()
    db.close()
    # The newer kind packs each file by itself, and has an old one that only says that Anki is too old.
    packer = shutil.which("zstd")
    with zipfile.ZipFile(file, "w") as deck:
        if packer:
            run(packer, "-qf", data, "-o", file.with_suffix(".zst"))
            deck.writestr("collection.anki2", b"An old Anki reads this")
            deck.write(file.with_suffix(".zst"), "collection.anki21b")
        else:
            deck.write(data, "collection.anki21")
    print("deck:", "new kind" if packer else "old kind", flush=True)


def make_old_deck(file):
    """Two cards of our own in the oldest kind, which keeps the names of its fields as JSON."""
    data = file.with_suffix(".db")
    data.unlink(missing_ok=True)
    db = sqlite3.connect(data)
    db.executescript(
        "CREATE TABLE col (id integer PRIMARY KEY, models text NOT NULL, decks text NOT NULL);"
        "CREATE TABLE notes (id integer PRIMARY KEY, mid integer NOT NULL, flds text NOT NULL);"
    )
    names = ["French", "English", "Example", "Example English", "Part of Speech"]
    models = json.dumps({"7": {"flds": [{"name": name} for name in names]}})
    decks = json.dumps({"1": {"name": "Default"}, "2": {"name": "Second deck"}})
    db.execute("INSERT INTO col VALUES (1, ?, ?)", (models, decks))
    cards = [
        ["remonter", "to go up again", "elle remonte", "she goes up again", "v"],
        ["une horloge", "clock", "une vieille horloge", "an old clock", "n"],
    ]
    db.executemany("INSERT INTO notes VALUES (?, 7, ?)", [(at, "\x1f".join(one)) for at, one in enumerate(cards, 1)])
    db.commit()
    db.close()
    with zipfile.ZipFile(file, "w") as deck:
        deck.write(data, "collection.anki2")


@check("Keeps a deck from Anki")
def _():
    # French is on since "Switches the extras on".
    deck = Path("/tmp/deck.apkg")  # The share sheet never leaves a space in a name, and the app takes none.
    make_deck(deck)
    share(deck, "Sample deck.apkg")
    # What it says about the deck is gone sooner than a slow Mac can look, so this looks at the deck itself.
    tap("My words", 60)
    try:
        expect("Sample deck", 30)
        expect("Look through Sample deck")
    finally:
        print("deck:", [label[:160] for label, _ in elements()], flush=True)
        shot("deck")
    tap("Look through Sample deck")
    expect("Find in French or English")
    shot("deck-list")
    tap("Open a random word")
    expect("More meanings", 30)
    shot("deck-word")
    here = find("Word 1 of 2")
    tap("The next word" if here else "The word before")
    expect("Word 2 of 2" if here else "Word 1 of 2")
    frame = expect("More meanings")
    step = 1 if here else -1  # A swipe to the right goes back, and one to the left goes on.
    ui("swipe", 170 - 80 * step, int(frame["y"]), 170 + 80 * step, int(frame["y"]), "--duration", "0.2")
    time.sleep(1)
    expect("Word 1 of 2" if here else "Word 2 of 2")
    shot("deck-swiped")
    tap("Back")
    tap("Back")
    tap("Back")
    # The sentence has another form than the card, and each has its own speaker.
    paste("Orla remonte son horloge chaque soir.")
    quiet()
    translate()
    expect("Hear the English")
    tap_word("remonte")
    tap_word("remonte")
    expect("Hear remonter from Sample deck")
    shot("deck-both-words")
    tap("verb")
    expect("Hear Je parle, nous parlons.")
    shot("what-a-verb-is")
    tap("verb")
    tap("Hear remonter from Sample deck")
    time.sleep(1)
    tap("Hear remonte")
    time.sleep(1)
    shot("deck-both-words-heard")
    quiet()
    home()
    second = Path("/tmp/second.apkg")
    make_old_deck(second)
    share(second, "Second.apkg")
    tap("My words", 60)
    expect("Look through Second deck", 30)
    shot("two-decks")
    home()
    paste("Orla remonte son horloge chaque soir.")
    quiet()
    translate()
    expect("Hear the English")
    for word, says in (("remonte", "elle remonte"), ("horloge", "une vieille horloge")):
        tap_word(word)
        tap_word(word)
        expect(says)
        shot(f"two-decks-{word[:3]}")
        ui("tap", 120, 40)  # Beside the sheet. What is called Close there is wider than the screen.
        time.sleep(1)


def find_lesson(number, unit):
    """Only the unit someone is in is open."""
    tap("Lessons")
    scroll_to(f"{unit}. ", times=20)
    if not find(f"Lesson {number},"):
        tap(f"{unit}. ")
    scroll_to(f"Lesson {number},", times=20)


@check("Reads a lesson of the course")
def _():
    find_lesson(9, "Sounds")
    shot("course")
    tap("Lesson 9,")
    shot("lesson")
    tap("Hear the lesson")
    for number in range(4):
        time.sleep(3)
        shot(f"lesson-{number}")
    expect("Pause")
    quiet()
    tap("Back")
    tap("Back")


@check("Plays the first story of the course")
def _():
    find_lesson(46, "Numbers, time and places")
    shot("story-in-list")
    tap("Lesson 46,")
    shot("story")
    tap("Hear the lesson")
    for number in range(5):
        time.sleep(8)
        shot(f"story-{number}")
    expect("Pause")
    quiet()
    tap("Back")
    tap("Back")


@check("Shows the signs of the IPA")
def _():
    find_lesson(11, "Sounds")
    tap("Lesson 11,")
    shot("signs")
    tap("Back")
    tap("Back")


@check("Asks for the French first")
def _():
    paste(lesson)
    listen(1, "before-say-first")
    quiet()
    home()
    tap("Settings")
    scroll_to("Extras:")
    tap("Extras:")
    time.sleep(3)
    for name in ("Say it first", "New, Learning, Known"):
        scroll_to(f"{name} on")
        tap(f"{name} on")
    shot("extras-say-first")
    home()
    tap("My words")
    shot("words-both")
    tap("Words on the page")
    expect("You know 0%")
    tap("le is known")
    shot("page-words")
    assert not find("You know 0%"), "a known word didn't count"
    tap("Back")
    tap("Say it first")
    tap("This page")
    expect("1 of ")
    tap("Short")
    shot("say-first")
    tap("Ask me")
    for number in range(5):
        time.sleep(1.5)
        shot(f"say-first-{number}")
    quiet()
    tap("Back")
    tap("Back")


@check("Reads a comic in the order of its panels")
def _():
    share(samples / "comic.png", "Photo.png", times=2)
    # Its capitals say that it is a comic, without a switch.
    expect("Column, read as number 4", 60)
    expect("A comic, from the left to the right")
    shot("comic-order")
    tap("Listen")
    listen(4, "comic")
    tap("Text")
    print("comic:", [label for label, _ in elements() if "robot" in label.lower() or "maison" in label.lower()], flush=True)
    shot("comic-text")


@check("Finds, pins and deletes a text, and goes on with the last one")
def _():
    for text in ("Alpha text. The clockwork turns here, and it turns slowly.", "Beta text. Nothing of that kind is in this one."):
        paste(text)
        quiet()
        home()
    shot("home-go-on")
    tap("Search all texts")
    time.sleep(3)
    write("clockwork")
    expect("Read from: ", 30)
    shot("search-all")
    tap("Read from: ")
    time.sleep(3)
    shot("search-opened")
    quiet()
    tap("Speed 1")
    tap("Only this one")
    tap("0.75 times as fast")
    shot("own-speed")
    home()
    tap("More for Beta text")
    time.sleep(1)
    shot("more")
    tap("Pin on top")
    time.sleep(1)
    shot("pinned")
    simctl("terminate", bundle)
    simctl("launch", bundle)
    expect("Beta text. ", 60)
    rows = [label for label, _ in elements() if re.search(r"(Alpha|Beta) text.*(min|end)", label)]
    print("recent:", rows, flush=True)
    assert any(label.endswith("pinned") for label in rows), "the pin is gone after a start"
    shot("go-on-after-start")
    tap("Go on with Alpha text")
    expect("Speed 0.75", 30)
    quiet()
    home()
    tap("More for Beta text")
    tap("Delete")
    time.sleep(1)
    tap("Settings")
    scroll_to("Deleted texts", times=12)
    tap("Deleted texts")
    shot("deleted")
    tap("Bring Beta text")
    expect("is back in Recent")
    home()
    expect("Beta text. ")


@check("Goes back to the last website and text, and changes the voice from the strip")
def _():
    if not find("Home"):
        return print("no strip on this phone", flush=True)
    paste("Gamma text. It is long enough to be read for a while, and then it waits.")
    quiet()
    home()
    expect("Go back to Gamma text")
    shot("strip-text")
    tap("My words")
    tap("Go back to Gamma text")
    expect("Mark this line")
    tap("Voices")
    expect("All voices")
    shot("voice-sheet")
    ui("tap", 120, 60)
    time.sleep(1)
    assert not find("All voices"), "the sheet stays open"
    home()
    tap("Open a website")
    time.sleep(2)
    write("en.wikipedia.org/wiki/Lighthouse", isGoing=True)
    time.sleep(12)
    for _ in range(3):
        ui("swipe", 150, 450, 150, 150, "--duration", "0.3")
        time.sleep(1)
    time.sleep(2)
    shot("web-left")
    home()
    print("strip:", [label for label, _ in elements() if label.startswith("Go back")], flush=True)
    simctl("terminate", bundle)
    simctl("launch", bundle)
    tap("Go back to the website", 60)
    time.sleep(12)
    shot("web-again")
    expect("Listen to this page")
    home()


@check("Saves everything and brings it back on an empty phone")
def _():
    here = Path(simctl("get_app_container", bundle, "data").strip())
    library = here / "Documents/SQLite/library.db"

    def counts():
        db = sqlite3.connect(library)
        try:
            # What was deleted isn't in a backup.
            texts = "SELECT id FROM docs WHERE deleted_at IS NULL"
            found = {"docs": db.execute(f"SELECT count(*) FROM ({texts})").fetchone()[0]}
            for table in ("sections", "pages", "marks"):
                found[table] = db.execute(f"SELECT count(*) FROM {table} WHERE doc IN ({texts})").fetchone()[0]
            found["study"] = db.execute("SELECT count(*) FROM study").fetchone()[0]
            settings = dict(db.execute("SELECT name, value FROM settings"))
            return found, {name: settings.get(name) for name in ("extras", "course", "ownVoices")}
        finally:
            db.close()

    share(samples / "plain.pdf", "Plain page.pdf")  # A file of its own has to come along.
    expect("Pause", 60)
    quiet()
    home()
    paste("This text is in the backup, and it comes back.")
    quiet()
    tap("Mark this line")
    time.sleep(1)
    home()
    before = counts()
    print("before:", before, flush=True)
    tap("Settings")
    scroll_to("Save everything", times=12)
    tap("Save everything")
    shot("backup")
    tap("Save a backup")
    made = []
    for _ in range(30):
        time.sleep(1)
        made = list((here / "Library/Caches/backup").glob("*.altervox"))
        if made and zipfile.is_zipfile(made[0]):
            break
    time.sleep(3)
    shot("backup-share")
    print("in the share sheet:", [label for label, _ in elements()][:40], flush=True)
    kept = Path("/tmp/kept.altervox")
    shutil.copy(made[0], kept)
    with zipfile.ZipFile(kept) as file:
        assert file.testzip() is None, "the file is broken"
        print("in the backup:", len(file.namelist()), "files,", kept.stat().st_size, "bytes", flush=True)
        assert any(name.endswith(".pdf") for name in file.namelist()), "the PDF isn't in it"

    # As after deleting the app: no library, no pages, no voices of someone's own.
    simctl("terminate", bundle)
    for name in ("SQLite", "pages", "own-voices"):
        shutil.rmtree(here / "Documents" / name, ignore_errors=True)
    simctl("launch", bundle)
    expect("Write something to hear", 60)
    time.sleep(3)
    shot("backup-empty")
    empty = counts()
    print("empty:", empty, flush=True)
    assert empty[0]["docs"] == 0, "the phone wasn't empty"

    # Files hands it over the same way, and iOS opens the app for it.
    print(simctl("openurl", kept.as_uri()), flush=True)
    time.sleep(4)
    shot("backup-opened")
    if not find("This backup"):
        print("iOS didn't open it, so it comes through the share sheet", flush=True)
        share(kept, "Alter Vox.altervox")
    expect("This backup", 60)
    expect("New on this iPhone")
    shot("backup-found")
    tap("Bring back")
    for _ in range(40):
        time.sleep(1)
        if counts()[0] == before[0]:
            break
    expect("Write something to hear", 60)
    shot("backup-back")
    after = counts()
    print("after:", after, flush=True)
    assert after == before, "something didn't come back"
    left = [str(one) for one in (here / "Library/Caches").glob("backup*/*")]
    assert not left, f"this was left behind: {left}"
    tap("Plain page")
    time.sleep(4)
    shot("backup-pdf")
    assert not find("This backup"), "it opened the backup again"
    quiet()
    home()


@check("Puts a copy in a folder by itself")
def _():
    tap("Settings")
    scroll_to("Save everything", times=12)
    tap("Save everything")
    scroll_to("Pick a folder", times=6)
    tap("Pick a folder")
    time.sleep(6)
    shot("folder-picker")
    print("in the picker:", [label for label, _ in elements()][:40], flush=True)
    for name in ("Browse", "On My iPhone"):
        if find(name):
            tap(name)
            time.sleep(2)
    shot("folder-there")
    tap("Open")
    time.sleep(3)
    shot("folder-picked")
    tap("Copy now")
    expect("Last copy", 60)
    shot("folder-copied")
    devices = Path.home() / "Library/Developer/CoreSimulator/Devices" / udid / "data/Containers"
    copies = [one for one in devices.rglob("Alter Vox auto *.altervox") if "Caches" not in one.parts]
    print("copies:", [(one.name, one.stat().st_size) for one in copies], flush=True)
    assert copies and all(zipfile.is_zipfile(one) for one in copies), "there is no whole copy"
    halves = list(devices.rglob(".half-*"))
    assert not halves, f"this was left behind: {halves}"
    # The bookmark has to open the folder again after a start.
    simctl("terminate", bundle)
    simctl("launch", bundle)
    expect("Write something to hear", 60)
    tap("Settings")
    scroll_to("Save everything", times=12)
    tap("Save everything")
    scroll_to("Copy now", times=6)
    assert not find("The folder can’t be reached"), "the folder is gone after a start"
    tap("Stop")
    expect("Pick a folder")
    home()


@check("Changes the colors")
def _():
    tap("Settings")
    shot("settings")
    for name in ("Poster", "Beige"):
        tap("Colors:")
        tap(name)
        shot(f"colors-{name}")
        tap("Back")
        shot(f"settings-{name}")


crashes = list((Path.home() / "Library/Logs/DiagnosticReports").glob("Alter*"))
for crash in crashes[:2]:
    print(crash.read_text()[:6000])
if crashes:
    failures.append("It closed by itself")
print("Failed:", failures or "nothing")
sys.exit(bool(failures))
