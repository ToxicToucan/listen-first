"""Makes the French dictionary of the app, `app/assets/french/words.txt`, from Wiktionary.

    curl -L https://huggingface.co/datasets/DataDock/wiktextract/resolve/main/2026-10-01.jsonl.gz | gzip -dc \\
        | grep -F '"lang_code": "fr"' | gzip > fr.jsonl.gz
    pip download wordfreq --no-deps && unzip wordfreq-*.whl    # only says which words are common
    python3 scripts/french-dictionary.py fr.jsonl.gz wordfreq/data/large_fr.msgpack.gz

Each line is a word and what it can be, with tabs between them:
    signe   nm:sign¦gesture   v=signer
A colon has meanings after it, and `=` says that it is a form of another word. The letters in front are the kind of
word, and after n its gender.
"""
import collections
import gzip
import json
import re
import sys
from pathlib import Path

import msgpack

source, counts = sys.argv[1:3]
target = Path(__file__).parent.parent / "app/assets/french/words.txt"
kinds = {
    "noun": "n", "verb": "v", "adj": "a", "adv": "d", "pron": "p", "prep": "r", "conj": "c", "det": "t", "num": "m",
    "intj": "i", "phrase": "x", "prep_phrase": "x", "proverb": "x", "contraction": "o", "article": "t", "particle": "d",
}  # fmt: skip
# Nobody meets these in a text of today, or they need more explaining than they help.
unwanted = {"obsolete", "archaic", "rare", "dated", "historical", "misspelling", "nonstandard", "Louisiana",
            "Old-French", "pronunciation-spelling", "abbreviation", "initialism", "derogatory", "ethnic"}  # fmt: skip
# A word with no other meaning keeps these: "espoir" is marked as from Louisiana, and is said everywhere.
spare = {"Louisiana", "derogatory", "dated", "rare", "historical"}
labels = ("derogatory", "vulgar", "slang", "informal", "colloquial", "figuratively", "Quebec", "Belgium", "Switzerland")
most_meanings = 8
longest = 90
# How rare a word may be: steps of a hundredth of a power of ten, from the most common one on.
rarest = 680

# It is a list of lists, each with the words that are as common as its place says.
common = {}
for place, words in enumerate(msgpack.unpackb(gzip.open(counts).read())[1:]):
    for word in words if place <= rarest else []:
        common[word] = place


def clean(gloss):
    gloss = re.sub(r"\s+", " ", gloss).strip().rstrip(".:;")
    if len(gloss) > longest:
        bare = re.sub(r"\s*\([^()]*\)", "", gloss)
        gloss = bare if len(bare) <= longest else bare[:longest].rsplit(" ", 1)[0].rstrip(",;") + "…"
    return gloss.replace("¦", "|").replace("\t", " ")


def is_common(word):
    parts = re.findall(r"[^\W\d_]+", word.lower())
    return bool(parts) and all(part in common or len(part) == 1 or part in ("qu", "jusqu", "lorsqu") for part in parts)


entries = collections.defaultdict(list)
for line in gzip.open(source, "rt"):
    entry = json.loads(line)
    kind = kinds.get(entry.get("pos"))
    word = entry.get("word", "").replace("’", "'")
    if entry.get("lang_code") != "fr" or not kind or "redirect" in entry or len(word) > 40:
        continue
    genders, late, last, meanings, forms = [], [], [], [], []
    for sense in entry.get("senses", []):
        tags = set(sense.get("tags", []))
        of = [one["word"].replace("’", "'") for one in sense.get("form_of", []) + sense.get("alt_of", []) if one.get("word")]
        if of:
            if not tags & {"obsolete", "misspelling", "abbreviation", "initialism"} and of[0] != word:
                forms.append(of[0])
            continue
        genders += [one for one in ("feminine", "masculine") if one in tags]
        glosses = sense.get("glosses", [])
        if not glosses or tags & (unwanted - spare):
            continue
        gloss = clean(glosses[-1])
        if not gloss:
            continue
        label = next((one for one in labels if one in tags), None)
        (last if tags & spare else late if label else meanings).append(f"({label}) {gloss}" if label else gloss)
    if kind == "n":
        # The line on top of the article says it best: "histoire f (plural histoires)".
        head = (entry.get("head_templates") or [{}])[0].get("expansion", "")
        said = re.match(re.escape(word) + r" (m or f|m|f)\b", head)
        found = {"m": "m", "f": "f", "m or f": "b"}[said[1]] if said else (genders[0][0] if genders else "")
        kind += found
    all_meanings = list(dict.fromkeys(meanings + late or ([] if forms else last)))[:most_meanings]
    if all_meanings:
        entries[word].append(f"{kind}:{'¦'.join(all_meanings)}")
    for form in dict.fromkeys(forms):
        entries[word].append(f"{kind[0]}={form}")

wanted = {word for word in entries if is_common(word)}
# What a form comes from has to be there too, however rare it is by itself.
for word in list(wanted):
    for one in entries[word]:
        if one[1] == "=" and one[2:] in entries:
            wanted.add(one[2:])
lines = []
for word in sorted(wanted):
    found = [one for one in dict.fromkeys(entries[word]) if one[1] != "=" or one[2:] in wanted]
    if found:
        lines.append("\t".join([word, *found]))
target.parent.mkdir(exist_ok=True)
target.write_text("\n".join(lines) + "\n")
print(f"{len(lines)} words, {target.stat().st_size / 1e6:.1f} MB")
missing = [word for word in sorted(common, key=common.get) if word not in entries and word.isalpha()][:60]
print("Common, but not in it:", " ".join(missing))
