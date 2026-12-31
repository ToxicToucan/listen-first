"""
Finds out when each word is said, by listening to the sound. It is what lets any voice light up its
words, also one that says nothing about time. The model is Facebook's wav2vec2, Apache 2.0.
"""

import numpy as np
import torch

RATE = 16000
STEP = 320 / RATE  # Seconds that one answer of the model stands for.
QUIET = 0  # The model's sign for "no new letter".


class Listener:
    def __init__(self, device):
        from transformers import AutoTokenizer, Wav2Vec2ForCTC

        name = "facebook/wav2vec2-base-960h"
        self.device = device
        self.model = Wav2Vec2ForCTC.from_pretrained(name).to(device).eval()
        self.signs = AutoTokenizer.from_pretrained(name).get_vocab()

    @torch.inference_mode()
    def hear(self, sound, rate):
        """How likely each letter is, for every 0.02 seconds."""
        wave = torch.as_tensor(sound, dtype=torch.float32, device=self.device)
        size = int(len(wave) * RATE / rate)
        wave = torch.nn.functional.interpolate(wave[None, None], size=size, mode="linear")[0]
        wave = (wave - wave.mean()) / (wave.std() + 1e-5)
        return torch.log_softmax(self.model(wave).logits[0].float(), -1).cpu().numpy()


def place_words(chances, words, signs, is_whole):
    """
    Start and end of each word in seconds, or None for one that isn't there yet. `words` are letters.
    It finds the best way through all letters in order. With `is_whole` the last letter has to be reached.
    """
    path, owner = [QUIET], [-1]
    for number, word in enumerate(words):
        for letter in word:
            path += [signs[letter], QUIET]
            owner += [number, -1]
        if word:
            path += [signs["|"], QUIET]
            owner += [-1, -1]
    count, places = len(chances), len(path)
    spots = np.arange(places)
    quiet = np.array([sign == QUIET for sign in path])
    path = np.array(path)
    # From a letter it can go to the next one without a pause, unless both are the same letter.
    may_jump = np.zeros(places, bool)
    may_jump[2:] = ~quiet[2:] & (path[2:] != path[:-2])
    best = np.full(places, -np.inf)
    best[0], best[1:2] = chances[0][QUIET], chances[0][path[1]] if places > 1 else 0
    back = np.zeros((count, places), np.int8)
    for time in range(1, count):
        one = np.concatenate(([-np.inf], best[:-1]))
        two = np.where(may_jump, np.concatenate(([-np.inf, -np.inf], best[:-2]))[:places], -np.inf)
        ways = np.stack([best, one, two])
        back[time] = ways.argmax(0)
        best = ways[back[time], spots] + chances[time][path]
    at = (places - 1 if best[-1] >= best[-2] else places - 2) if is_whole and places > 1 else int(best.argmax())
    times = [None] * len(words)
    for time in range(count - 1, -1, -1):
        word = owner[at]
        if word >= 0:
            end = times[word][1] if times[word] else (time + 1) * STEP
            times[word] = (time * STEP, end)
        at -= int(back[time][at])
    return times


def fill_gaps(times, until):
    """Words without letters, such as a dash, get the moment between their neighbors. Each word lasts to the next."""
    known = [(number, span) for number, span in enumerate(times) if span]
    filled, last = [], 0.0
    for number, span in enumerate(times):
        if not span:
            after = next((one[0] for place, one in known if place > number), until)
            span = (last, min(after, last + 0.1))
        filled.append((round(max(span[0], last if filled else 0.0), 3), round(max(span[1], span[0]), 3)))
        last = filled[-1][1]
    return filled
