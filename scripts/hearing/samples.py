"""Gets French recordings that someone wrote down (FLEURS, CC BY 4.0), single and joined into one long file."""

import csv
import io
import json
import sys
import tarfile
import urllib.request
from pathlib import Path

import numpy
import soundfile

out = Path(sys.argv[1])
count = int(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
home = "https://huggingface.co/datasets/google/fleurs/resolve/main/data/fr_fr/"
rows = csv.reader(io.StringIO(urllib.request.urlopen(home + "dev.tsv").read().decode()), delimiter="\t", quoting=csv.QUOTE_NONE)
texts = {row[1]: row[2] for row in rows}
taken, seen = [], set()
with tarfile.open(fileobj=urllib.request.urlopen(home + "audio/dev.tar.gz"), mode="r|gz") as tar:
    for member in tar:
        name = Path(member.name).name
        text = texts.get(name)
        if not text or text in seen:
            continue
        seen.add(text)
        sound, rate = soundfile.read(io.BytesIO(tar.extractfile(member).read()), dtype="float32")
        taken.append((f"clip{len(taken):03}.wav", text, sound))
        if len(taken) == count:
            break
joined, truth, at = [], [], 0
for number, (name, text, sound) in enumerate(taken):
    soundfile.write(out / name, sound, rate, subtype="PCM_16")
    gap = numpy.zeros(int(rate * (0.3 + number % 4 * 0.4)), "float32")
    truth.append({"file": name, "text": text, "from": at / rate, "to": (at + len(sound)) / rate})
    joined += [sound, gap]
    at += len(sound) + len(gap)
soundfile.write(out / "long.wav", numpy.concatenate(joined), rate, subtype="PCM_16")
(out / "truth.json").write_text(json.dumps(truth, ensure_ascii=False))
