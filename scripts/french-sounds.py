"""Makes `app/assets/french/sounds.txt`, how each word of the dictionary sounds, from Wiktionary.

    python3 scripts/french-sounds.py fr.jsonl.gz    # the same file as for french-dictionary.py

Each line is a word and its sounds in the signs of the lessons: `petit   pəti`. A word that sounds another way as
another kind of word has each of them, with the letter of its kind in front: `est   v:ɛ   n:ɛst`.
What has a sign that the lessons don't explain is left out, so nothing is guessed.
"""
import collections
import gzip
import json
import re
import sys
import unicodedata
from pathlib import Path

here = Path(__file__).parent.parent / "app"
words = {line.split("\t")[0] for line in (here / "assets/french/words.txt").read_text().split("\n") if line}
kinds = {
    "noun": "n", "verb": "v", "adj": "a", "adv": "d", "pron": "p", "prep": "r", "conj": "c", "det": "t", "num": "m",
    "intj": "i", "phrase": "x", "prep_phrase": "x", "proverb": "x", "contraction": "o", "article": "t", "particle": "d",
}  # fmt: skip
wave = "\u0303"
signs = set("ieɛaɑɔouyøœəjwɥpbtdkɡfvszʃʒmnɲŋlʁ " + wave)
usual = {"France", "Paris", "Parisian", "standard", "Standard", "Europe", "usual"}
# Where Wiktionary starts with a rare one, or with a word that is only written the same.
ours = {"tous": "a:tu\tt:tu\tp:tus", "second": "səɡɔ̃", "de": "də", "les": "le", "des": "de", "mes": "me", "tes": "te", "ses": "se", "ces": "se", "plus": "ply"}


def plain(ipa):
    ipa = unicodedata.normalize("NFD", ipa.strip())
    if not re.fullmatch(r"[/\[\\].*[/\]\\]", ipa):
        return None
    ipa = ipa[1:-1]
    ipa = re.sub(r"\([^()]*\)", "", ipa)  # What is often left out, such as the e in "samedi".
    ipa = re.sub("[.ˈˌː‿'’\u0361-]", "", ipa).replace("g", "ɡ").replace("r", "ʁ").replace("ʀ", "ʁ")
    ipa = ipa.replace("o" + wave, "ɔ" + wave).replace("a" + wave, "ɑ" + wave).replace("e" + wave, "ɛ" + wave)
    ipa = re.sub(r"\s+", " ", ipa).strip()
    isWhole = ipa and set(ipa) <= signs and not re.search(f"(?<![ɑɛɔœ]){wave}", ipa)
    return ipa if isWhole else None


found = collections.defaultdict(dict)
for line in gzip.open(sys.argv[1], "rt"):
    entry = json.loads(line)
    # English words that are written the same are in there too.
    if entry.get("lang_code") != "fr":
        continue
    word, kind = entry.get("word", "").replace("’", "'"), kinds.get(entry.get("pos"))
    word = word if word in words else word.lower()
    if word not in words or not kind or kind in found[word]:
        continue
    all = [one for one in entry.get("sounds", []) if one.get("ipa")]
    here_ = [one for one in all if not one.get("tags") or usual & set(one["tags"])]
    sound = plain(here_[0]["ipa"]) if here_ else None
    if sound:
        found[word][kind] = sound



def formsIn():
    """Each form with its base and kind, from the dictionary."""
    for line in (here / "assets/french/words.txt").read_text().split("\n"):
        word, *all = line.split("\t")
        for one in all:
            match = re.match(r"([a-z])[a-z]*=(.+)", one)
            if match:
                yield word, match[1], match[2]


def same(word, kind, base):
    """The word that always sounds like this form, and what to take off its sound. None when no rule is sure."""
    if kind in "na" and word in (base + "s", base + "x", base + "es", base + "e"):
        # "Années" is "année", and "jolie" is "joli".
        if word[len(base):] in "sx" or base[-1] in "éiu" and not base.endswith("gu"):
            return base, ""
    if kind == "v" and word in (base + "s", base + "e", base + "es") and base[-1] in "éiu" and len(base) > 2:
        return base, ""
    if kind == "v" and base.endswith("er"):
        stem = base[:-2]
        if word in (stem + "é", stem + "ez", stem + "ée", stem + "és", stem + "ées"):
            return base, ""
        if word in (stem + "e", stem + "es", stem + "ent") and stem[-1] not in "iuyéaoe":
            return base, "e"
        # "Répète" has the open sound that its letter says.
        open_ = re.sub("é([^aeiouyéè]+)$", r"è\1", stem)
        if open_ != stem and word in (open_ + "e", open_ + "es", open_ + "ent"):
            return base, "é"
    return None


derived = {}
checked = [0, 0, []]
for turn in range(2):  # "Années" needs "année" first.
    for word, kind, base in formsIn():
        rule = same(word, kind, base)
        source = {**derived.get(rule[0], {}), **found.get(rule[0], {})} if rule else {}
        sound = source.get(kind) or (source and len(set(source.values())) == 1 and next(iter(source.values())))
        if not sound:
            continue
        if rule[1] == "é":
            sound, isSure = re.subn("e([^ieɛaɑɔouyøœə]+)e$", r"ɛ\1", sound)
            if not isSure:
                continue
        elif rule[1]:
            # The vowel before it opens in "aide", so only the others are sure.
            vowels = re.findall("[ieɛaɑɔouyøœə]", sound[:-1])
            if not sound.endswith("e") or not vowels or vowels[-1] in "eøə" or sound[-2] in "jwɥ" and word[-3:] != "lle":
                continue
            sound = sound[:-1]
        real = found.get(word, {}).get(kind)
        if real and turn == 0:
            checked[0] += 1
            checked[1] += real == sound
            if real != sound:
                checked[2].append((word, real, sound))
        elif not found.get(word):
            derived.setdefault(word, {})[kind] = sound
print("rules agree with Wiktionary in", checked[1], "of", checked[0], checked[2][::max(1, len(checked[2]) // 60)])
for word, sounds in derived.items():
    found[word] = sounds

rows = []
for word, sounds in sorted(found.items()):
    if not sounds:
        continue
    if word in ours:
        rows.append(f"{word}\t{ours[word]}")
        continue
    different = set(sounds.values())
    parts = list(different) if len(different) == 1 else [f"{kind}:{sound}" for kind, sound in sounds.items()]
    rows.append("\t".join([word, *parts]))
target = here / "assets/french/sounds.txt"
target.write_text("\n".join(rows) + "\n")
print(len(rows), "of", len(words), "words,", target.stat().st_size, "bytes")
