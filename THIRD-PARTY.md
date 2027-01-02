# Work of others

These keep their own licenses. Packages from npm and PyPI are listed in `app/package.json` and `pc/requirements.txt`.

## In the app

- **Departure Mono**, copyright 2022–2024 Helena Zhang. SIL Open Font License 1.1, in [app/assets/fonts/DepartureMono-LICENSE.txt](app/assets/fonts/DepartureMono-LICENSE.txt).
- **Noto Sans Mono**, copyright 2022 The Noto Project Authors (https://github.com/notofonts/latin-greek-cyrillic). Only the letters for sounds (IPA) are in the app. SIL Open Font License 1.1, in [app/assets/fonts/NotoSansMono-LICENSE.txt](app/assets/fonts/NotoSansMono-LICENSE.txt).
- **IBM Plex Mono**, copyright 2017 IBM Corp. with Reserved Font Name "Plex". [SIL Open Font License 1.1](https://github.com/IBM/plex/blob/master/LICENSE.txt). It is installed as a package.
- **fzstd**, copyright 2020 Arjun Barrett. MIT License. It is installed as a package, and opens newer decks from Anki.
- **PDF.js**, by Mozilla. Apache License 2.0. `app/public/pdf.worker.min.mjs` is a copy from the package, for the browser preview.
- **expo-speech**, copyright 650 Industries. MIT License. `app/patches` has our change.
- **kokoro-coreml**, by Matt Mireles. Apache License 2.0. `app/pods/KokoroVoice.podspec` says which parts are used.
- **PhononCore** 0.10.2, by Gradium, from [xn-ptts](https://github.com/gradium-ai/xn-ptts). MIT License or Apache License 2.0. It runs the Phonon voice. What it is made of is in [licenses/phonon-core.json](licenses/phonon-core.json), with every license.
- **Pokka** 1.2.0, by bgub, from [bgub/pokka](https://github.com/bgub/pokka). Apache License 2.0. The folder `pokka` runs it. All that is built with it is in [licenses/pokka.json](licenses/pokka.json), under licenses such as MIT and Apache 2.0.
- **Three French speakers for Pokka**, `fr-m1.bin`, `fr-m2.bin` and `fr-m3.bin` in `app/assets/voices/pokka`, made from speakers 4937, 928 and 296 of CML-TTS. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changed: only the features that Pokka takes of a voice are kept.
- **Reaper Dramatic**, a voice of our own for Pokka, was made from sound that Fish Audio's Drama 3 made in our own voice. Built with Fish Audio. [Fish Audio Community License 1.0](https://huggingface.co/fishaudio/drama-3/blob/main/LICENSE). The files are `reaper-dramatic.bin` in `app/assets/voices/pokka` and its sample.
- **Short samples** made with Kokoro-82M, Phonon 31M and Pokka Mini, in `app/assets/voices/samples`.
- **CMU Pronouncing Dictionary**, copyright 1993-2015 Carnegie Mellon University. Its license is in [app/assets/voices/CMUDICT-LICENSE.txt](app/assets/voices/CMUDICT-LICENSE.txt). The first way to say each word is kept, in `words.txt`.
- **Wiktionary**, by its writers, taken out by [Wiktextract](https://github.com/tatuylonen/wiktextract) (Tatu Ylonen). [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), and so is `app/assets/french/words.txt`, which is made from it: French words with their kinds and English meanings. Changed: only common words, short meanings and no examples are kept. `scripts/french-dictionary.py` does that, with the word counts of **wordfreq** by Robyn Speer (data CC BY-SA 4.0) to tell which words are common. `app/assets/french/sounds.txt` is made from it too, by `scripts/french-sounds.py`, under the same license: how each of these words sounds. Changed: in the signs of the lessons, and a form that always sounds like another one has its sound.
- **g2p_en**, by Kyubyong Park and Jongseok Park. Apache License 2.0. Its small network guesses how names sound. Its numbers are stored in fewer bits, in `letters.bin`.
- **The styles of six speakers of Kokoro-82M**, by hexgrad. Apache License 2.0. Stored in fewer bits.

## Downloaded by the app when asked

- **Kokoro-82M** 1.0, by hexgrad, converted to Core ML by Matt Mireles. Apache License 2.0.
- **Phonon 31M** for English, by Gradium, with eight of its speakers. Apache License 2.0. Its larger sizes are not for commercial use, so they are not used.
- **Pokka Mini**, by bgub. Apache License 2.0. Its speakers Clara, Arthur, Dean and June are from the CSTR VCTK Corpus (Christophe Veaux, Junichi Yamagishi, Kirsten MacDonald, University of Edinburgh), Oliver from Hi-Fi TTS (Evelina Bakhturina et al.), Walter from LibriSpeech (Vassil Panayotov et al., enhanced by Kyutai) and Sylvie from the SIWIS French Speech Synthesis Database (Honnet et al., Idiap), all [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Stuart and Grace are CC0. The names are ours. Its French words come from ipa-dict (MIT). Its English words come from Misaki, which says Apache 2.0, but where Misaki has them from isn't clear, so look at that again before the app is sold.

## Downloaded on the PC by `pc/start.cmd`

- **Kokoro-82M** 1.0, by hexgrad. Apache License 2.0. Its Python package uses **espeak-ng**, which is GPL 3.0. It is not in this repository and not in the iPhone app, and has to be replaced before the PC program is given out as a finished product.
- **Pocket TTS**, by Kyutai. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Its voices Vera, Charles, Paul and Eve are from the CSTR VCTK Corpus of the University of Edinburgh and Alba from Kyutai, all CC BY 4.0. Caro, Peter and Bill are CC0. Its voices Cosette and Jean are not for commercial use and are never offered.
- **wav2vec 2.0**, by Meta, through transformers. Apache License 2.0. It finds when each word is said.

## Downloaded on the PC by `pc/drama.cmd`, only when asked

- **Drama 3**, by Fish Audio, made smaller by the maker of faster-drama3. [Fish Audio Community License 1.0](https://huggingface.co/fishaudio/drama-3/blob/main/LICENSE): free for personal use, and for a paid product below 500,000 US dollars a year. Offering it to others as a reading service needs a contract. Built with Fish Audio.
- **faster-drama3**, by Creeper5261. MIT License.
- **Recordings of four British speakers**, from the CSTR VCTK Corpus of the University of Edinburgh, cleaned by Kyutai. CC BY 4.0. Drama 3 copies their voices.

The Apache License 2.0 is in [app/assets/voices/APACHE-2.0.txt](app/assets/voices/APACHE-2.0.txt).

## Theme colors

Ten themes use colors from these projects, some of them adjusted. The projects did not make or approve this app. All use the MIT License below.

- One Dark Pro: Copyright (c) 2013-2022 Binaryify
- Dracula: Copyright (c) 2023 Dracula Theme
- SynthWave ’84: Copyright (c) 2019 Robb Owen
- Catppuccin: Copyright (c) 2021 Catppuccin
- Tokyo Night: Copyright (c) 2018-present Enkia
- Gruvbox: by morhetz. Its [readme](https://github.com/morhetz/gruvbox) says MIT/X11 and has no copyright line
- Nord: Copyright (c) 2016-present Sven Greb
- Monokai, from Visual Studio Code: Copyright (c) 2015 - present Microsoft Corporation
- Rosé Pine: Copyright (c) 2023 Rosé Pine
- Solarized: Copyright (c) 2011 Ethan Schoonover

### MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
