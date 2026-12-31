"""
Says one text in several voices, and writes a sound file and the waiting times of each:

    python compare.py text.txt out drama/vera kokoro/bf_emma
"""

import sys
import time
import wave
from pathlib import Path

import numpy as np

from voices import RATE, families


def main():
    text = " ".join(Path(sys.argv[1]).read_text("utf-8").split())
    out = Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    opened = {}
    for voice in sys.argv[3:]:
        family, _, speaker = voice.partition("/")
        if family not in opened:
            opened[family] = families[family]()
        opened[family].warm(speaker)
        for _ in opened[family].say(text, speaker, lambda: False):
            pass  # The listener is slow the first time too.
        begin, first, sound, count = time.perf_counter(), None, [], 0
        for kind, value in opened[family].say(text, speaker, lambda: False):
            if kind == "sound":
                first = first or time.perf_counter() - begin
                sound.append(value)
            else:
                count += len(value)
        took = time.perf_counter() - begin
        sound = np.concatenate(sound)
        with wave.open(str(out / f"{family}-{speaker}.wav"), "wb") as file:
            file.setparams((1, 2, RATE, 0, "NONE", ""))
            file.writeframes((np.clip(sound, -1, 1) * 32767).astype("<i2").tobytes())
        length = len(sound) / RATE
        print(
            f"{voice}: first sound with its words after {first:.2f} s, {length:.1f} s of speech in {took:.1f} s, "
            f"{count} of {len(text.split())} words timed",
            flush=True,
        )


if __name__ == "__main__":
    main()
