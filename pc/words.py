"""The words of a text and where they are, and how a word sounds in plain letters."""

import re

from num2words import num2words


def words_of(text):
    """Start and end of every word, as places in the text. Counted in UTF-16, because the app counts that way."""
    found, place, at = [], 0, 0
    for match in re.finditer(r"\S+", text):
        place += _wide(text[at : match.start()])
        end = place + _wide(match.group())
        found.append((match.group(), place, end))
        place, at = end, match.end()
    return found


def _wide(text):
    return len(text.encode("utf-16-le")) // 2


def letters_of(word):
    """Only the letters A to Z and ' as they are spoken, such as FIFTY SIX for 56. Empty when nothing is said."""

    def number(match):
        digits = match.group().replace(",", "")
        try:
            value = float(digits) if "." in digits else int(digits)
            is_year = isinstance(value, int) and len(digits) == 4 and 1100 <= value < 2100 and "," not in match.group()
            return " " + num2words(value, to="year" if is_year else "cardinal") + " "
        except Exception:
            return " "

    spoken = re.sub(r"\d[\d,]*(?:\.\d+)?", number, word).replace("’", "'").replace("%", " percent").replace("&", " and ")
    return re.sub(r"[^A-Z']", "", spoken.upper()).strip("'")


def cut_first(text, most=60):
    """
    A long line in two, so the start of it can be heard sooner. It only cuts after a comma or another
    pause, because a voice sounds wrong when it stops in the middle of a thought.
    """
    if len(text) <= most:
        return [text]
    for match in re.finditer(r"[,;:—–]\s+", text):
        if 18 <= match.end() <= most * 1.6 and len(text) - match.end() > 12:
            return [text[: match.end()], text[match.end() :]]
    return [text]
