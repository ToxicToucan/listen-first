"""
Fish Audio Drama 3, a much larger voice than the others. It is an extra: `drama.cmd` gets it, and
without it the server works as before. It needs an NVIDIA card, about 21 GB of it at full speed.

It copies the voice of a short recording. These are British speakers from the VCTK recordings of the
University of Edinburgh (CC BY 4.0), who read them so that voices could be made from them.
"""

import importlib.util
import io
import os
import re
import wave
from pathlib import Path

import numpy as np

RATE = 24000
FROM = 44100  # What Drama 3 gives.
FRAME = 2048  # Samples in one of its steps.
# Every speaker reads this same sentence. Drama 3 has to know what is said in the recording.
SAID = (
    "If the red of the second bow falls upon the green of the first, the result is to give a bow with an "
    "abnormally wide yellow band, since red and green light when mixed form yellow."
)
RECORDINGS = {"vera": "p229", "eve": "p361", "charles": "p254", "paul": "p259"}
# Voices of your own: `my-voices/Name.wav`, and `my-voices/Name.txt` with exactly what is said in it.
# In a folder with the name of a group, such as `my-voices/American women`, they are listed there.
# They stay on this PC: git leaves the folder out. A new one shows after a restart.
OWN = Path(__file__).parent / "my-voices"
GROUPS = ("British men", "British women", "American men", "American women")


def own_voices():
    """The recordings in `my-voices` that have their text beside them."""
    files = [file for file in sorted(OWN.rglob("*.wav")) if file.with_suffix(".txt").is_file()]
    return {"my-" + re.sub(r"\W+", "-", file.stem.lower()): file for file in files}


def listed(file):
    """The name, accent and group of a voice of your own."""
    group = file.parent.name if file.parent.name in GROUPS else GROUPS[0]
    return file.stem, group.split()[0], group


def said(speaker):
    """What is said in the recording of a speaker."""
    own = own_voices().get(speaker)
    return own.with_suffix(".txt").read_text("utf-8-sig").strip() if own else SAID


def is_here():
    """Whether both the program and the 24.6 GB model are on this PC."""
    if importlib.util.find_spec("faster_drama3") is None:
        return False
    from faster_drama3.models import resolve_model

    try:
        return os.path.isfile(resolve_model("drama-3"))
    except (OSError, ValueError):
        return False


def recording(speaker):
    """The short recording of a speaker, the way Drama 3 wants it."""
    import soundfile
    import soxr
    from huggingface_hub import hf_hub_download

    own = own_voices().get(speaker)
    path = own or hf_hub_download("kyutai/tts-voices", f"vctk/{RECORDINGS[speaker]}_023_enhanced.wav")
    sound, rate = soundfile.read(path, dtype="float32", always_2d=True)
    sound = soxr.resample(sound.mean(1), rate, FROM)
    file = io.BytesIO()
    with wave.open(file, "wb") as out:
        out.setparams((1, 2, FROM, 0, "NONE", ""))
        out.writeframes((np.clip(sound, -1, 1) * 32767).astype("<i2").tobytes())
    return file.getvalue()


def most_steps(text):
    """Now and then a take doesn't stop by itself. No voice needs longer than this for a line."""
    return min(4096, int((4 + len(text) * 0.16) * FROM / FRAME))


class Drama:
    """Starts to talk before the line is made. It doesn't know its times, so we listen along."""

    name = "Drama 3"
    speakers = {
        "vera": ("Vera", "British", "British women"),
        "eve": ("Eve", "British", "British women"),
        "charles": ("Charles", "British", "British men"),
        "paul": ("Paul", "British", "British men"),
        **{speaker: listed(file) for speaker, file in own_voices().items()},
    }

    def __init__(self):
        from faster_drama3 import cuda_pool

        # DRAMA_MB leaves more of the card to a game, and is slower. 0 takes what it needs.
        limit = int(os.environ.get("DRAMA_MB", "0"))
        # After ten quiet minutes it gives the memory of the card back.
        self.opened = cuda_pool("drama-3", positions=2048, vram_mib=limit, compact_tower=True, max_queue=1, idle_s=600)
        self.pool = self.opened.__enter__()

    def warm(self, speaker):
        self.pool.register_voice(speaker, recording(speaker), said(speaker), wait_s=30)
        for _ in self.pieces("Ready when you are.", speaker):
            pass

    def pieces(self, text, speaker):
        """The sound as it is made. Closing this stops the making of it."""
        import soxr

        change = soxr.ResampleStream(FROM, RATE, 1, dtype="float32")
        # The same seed each time, so a voice doesn't change its mood from line to line.
        with self.pool.stream(text, voice=speaker, seed=17, max_frames=most_steps(text), wait_s=10) as packets:
            for packet in packets:
                yield change.resample_chunk(np.frombuffer(packet, "<i2").astype(np.float32) / 32768)
        yield change.resample_chunk(np.zeros(0, np.float32), last=True)

    def say(self, text, speaker, is_over):
        from contextlib import closing

        from voices import heard

        with closing(self.pieces(text, speaker)) as pieces:
            yield from heard(text, pieces, is_over)
