# Work of others

These keep their own licenses. Packages from npm and PyPI are listed in `app/package.json` and `pc/requirements.txt`.

## In the app

- **Departure Mono**, copyright 2022–2024 Helena Zhang. SIL Open Font License 1.1, in [app/assets/fonts/DepartureMono-LICENSE.txt](app/assets/fonts/DepartureMono-LICENSE.txt).
- **IBM Plex Mono**, copyright 2017 IBM Corp. with Reserved Font Name "Plex". [SIL Open Font License 1.1](https://github.com/IBM/plex/blob/master/LICENSE.txt). It is installed as a package.
- **PDF.js**, by Mozilla. Apache License 2.0. `app/public/pdf.worker.min.mjs` is a copy from the package, for the browser preview.
- **expo-speech**, copyright 650 Industries. MIT License. `app/patches` has our change.
- **kokoro-coreml**, by Matt Mireles. Apache License 2.0. `app/pods/KokoroVoice.podspec` says which parts are used.
- **PhononCore** 0.10.2, by Gradium, from [xn-ptts](https://github.com/gradium-ai/xn-ptts). MIT License or Apache License 2.0. It runs the Phonon voice. What it is made of is in [licenses/phonon-core.json](licenses/phonon-core.json), with every license.
- **Short samples** made with Kokoro-82M and Phonon 31M, in `app/assets/voices/samples`.
- **CMU Pronouncing Dictionary**, copyright 1993-2015 Carnegie Mellon University. Its license is in [app/assets/voices/CMUDICT-LICENSE.txt](app/assets/voices/CMUDICT-LICENSE.txt). The first way to say each word is kept, in `words.txt`.
- **g2p_en**, by Kyubyong Park and Jongseok Park. Apache License 2.0. Its small network guesses how names sound. Its numbers are stored in fewer bits, in `letters.bin`.
- **The styles of six speakers of Kokoro-82M**, by hexgrad. Apache License 2.0. Stored in fewer bits.

## Downloaded by the app when asked

- **Kokoro-82M** 1.0, by hexgrad, converted to Core ML by Matt Mireles. Apache License 2.0.
- **Phonon 31M** for English, by Gradium, with eight of its speakers. Apache License 2.0. Its larger sizes are not for commercial use, so they are not used.

## Downloaded on the PC by `pc/start.cmd`

- **Kokoro-82M** 1.0, by hexgrad. Apache License 2.0. Its Python package uses **espeak-ng**, which is GPL 3.0. It is not in this repository and not in the iPhone app, and has to be replaced before the PC program is given out as a finished product.
- **Pocket TTS**, by Kyutai. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Its voices Vera, Charles, Paul and Eve are from the CSTR VCTK Corpus of the University of Edinburgh and Alba from Kyutai, all CC BY 4.0. Caro, Peter and Bill are CC0. Its voices Cosette and Jean are not for commercial use and are never offered.
- **wav2vec 2.0**, by Meta, through transformers. Apache License 2.0. It finds when each word is said.

The Apache License 2.0 is in [app/assets/voices/APACHE-2.0.txt](app/assets/voices/APACHE-2.0.txt).
