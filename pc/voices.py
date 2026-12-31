"""
The voices. Each one says a line piece by piece, and tells when its words are said:

    for kind, value in voice.say(text, speaker, is_over): ...

`("sound", samples)` is more of the sound, and `("words", [[start, end, from, to], ...])` are words: their
place in the text, and their seconds in the sound of this line. To add a voice, write a class like
these and put it in `families` below. `heard` gives the times for one that doesn't know them.
"""

import threading

import numpy as np
import torch

import drama
from listener import Listener, fill_gaps, place_words
from words import cut_first, letters_of, words_of

RATE = 24000
device = "cuda" if torch.cuda.is_available() else "cpu"


class Kokoro:
    """Knows by itself when each word is said."""

    name = "Kokoro"
    speakers = {
        "bf_emma": ("Emma", "British", "British women"),
        "bf_isabella": ("Isabella", "British", "British women"),
        "bm_george": ("George", "British", "British men"),
        "bm_fable": ("Fable", "British", "British men"),
        "af_heart": ("Heart", "American", "American women"),
        "am_michael": ("Michael", "American", "American men"),
    }

    def __init__(self):
        from kokoro import KModel, KPipeline

        repo = "hexgrad/Kokoro-82M"
        self.model = KModel(repo_id=repo).to(device).eval()
        self.ways = {code: KPipeline(lang_code=code, repo_id=repo, model=self.model) for code in "ab"}

    def warm(self, speaker):
        for _ in self.say("Ready.", speaker, lambda: False):
            pass

    def say(self, text, speaker, is_over):
        done, place = 0.0, 0
        words = words_of(text)
        for part in cut_first(text):
            for result in self.ways[speaker[0]](part, voice=speaker, split_pattern=None):
                if is_over():
                    return
                if result.audio is None:
                    continue
                sound = result.audio.numpy()
                spans, place = self._match(words, place, result.tokens or [])
                yield "words", [[start, end, round(a + done, 3), round(b + done, 3)] for start, end, a, b in spans]
                yield "sound", sound
                done += len(sound) / RATE

    @staticmethod
    def _match(words, place, tokens):
        """Kokoro cuts words its own way, such as a comma apart. This puts its pieces back into our words."""
        spans, rest, last = [], None, 0.0
        for token in tokens:
            for piece in token.text.split():
                if place >= len(words):
                    return spans, place
                if rest is None:
                    rest, start = words[place][0], token.start_ts if token.start_ts is not None else last
                at = rest.find(piece)
                rest = rest[at + len(piece) :] if at >= 0 else ""
                last = token.end_ts if token.end_ts is not None else last
                if not rest:
                    spans.append((words[place][1], words[place][2], start, last))
                    place, rest = place + 1, None
        return spans, place


class Pocket:
    """Starts to talk before the line is made. It doesn't know its times, so we listen along."""

    name = "Pocket"
    # Never Cosette or Jean: they are not for commercial use.
    speakers = {
        "vera": ("Vera", "British", "British women"),
        "charles": ("Charles", "British", "British men"),
        "paul": ("Paul", "British", "British men"),
        "eve": ("Eve", "British", "British women"),
        "peter_yearsley": ("Peter", "British", "British men"),
        "caro_davy": ("Caro", "British", "British women"),
        "bill_boerst": ("Bill", "American", "American men"),
        "alba": ("Alba", "Scottish", "British women"),
    }

    def __init__(self):
        from pocket_tts import TTSModel

        self.model = TTSModel.load_model()
        if device == "cuda":
            self.model.to(device)
        self.states = {}

    def _state(self, speaker):
        if speaker not in self.states:
            self.states[speaker] = self.model.get_state_for_audio_prompt(speaker)
        return self.states[speaker]

    def warm(self, speaker):
        for _ in self.say("Ready.", speaker, lambda: False):
            pass

    def say(self, text, speaker, is_over):
        stop = threading.Event()
        pieces = self.model.generate_audio_stream(self._state(speaker), text, stop=stop)
        try:
            yield from heard(text, (piece.detach().cpu().numpy() for piece in pieces), is_over)
        finally:
            stop.set()


families = {"pocket": Pocket, "kokoro": Kokoro}
if device == "cuda" and drama.is_here():
    families["drama"] = drama.Drama

_listener = None


def listener():
    global _listener
    if _listener is None:
        _listener = Listener(device)
    return _listener


# The first look comes early, so the voice can start. Later ones have time.
FIRST_LOOK, NEXT_LOOK = 0.6, 1.2
# The last bit of a sound that isn't finished can still change its meaning.
UNSURE = 0.2


def heard(text, pieces, is_over):
    """Passes on the sound of a voice, and adds when each word is said by listening to it."""
    words = words_of(text)
    letters = [letters_of(word) for word, _, _ in words]
    sound = np.zeros(0, np.float32)
    sent, told, begin, look_at = 0, 0, 0.0, FIRST_LOOK

    def look(is_whole):
        """Listens from the last word it was sure of, so a long line isn't heard again and again."""
        nonlocal told, begin
        part = sound[int(begin * RATE) :]
        if told >= len(words) or len(part) < RATE * 0.1:
            return []
        times = place_words(listener().hear(part, RATE), letters[told:], listener().signs, is_whole)
        length = len(part) / RATE
        if not is_whole:
            # Only words that are followed by another one are surely over.
            sure = [n for n, span in enumerate(times) if span and span[1] < length - UNSURE]
            times = times[: max(sure[-1], 0)] if sure else []
        found = [
            [words[told + n][1], words[told + n][2], round(a + begin, 3), round(b + begin, 3)]
            for n, (a, b) in enumerate(fill_gaps(times, length))
        ]
        if found:
            told += len(found)
            begin = found[-1][3]
        return found

    for piece in pieces:
        if is_over():
            return
        sound = np.concatenate([sound, piece])
        if len(sound) / RATE < look_at:
            # Before the first look nothing is sent, so the light never comes after the voice.
            if sent:
                yield "sound", piece
                sent = len(sound)
            continue
        found = look(False)
        if found:
            yield "words", found
        yield "sound", sound[sent:]
        sent = len(sound)
        look_at = sent / RATE + NEXT_LOOK
    found = look(True)
    if found:
        yield "words", found
    if sent < len(sound):
        yield "sound", sound[sent:]
