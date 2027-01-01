# Alter Vox

A listen-first reading app for the iPhone. `README.md` says what it does and where things are. The owner uses an iPhone Duo and a Windows PC.

- What counts most: from a paste or a share to the first word in under a second, and a light that follows the voice exactly.
- `cd app && npm run check` before a push. For the screens, `npm run web` with a real paste. A browser never counts as an iPhone test.
- Never change `bundleIdentifier`, `slug` or `library.db`. Any of them starts an empty library.
- Everything pushed is public. No secrets, no names, no documents of anyone.
- Nothing that costs money, needs an account or publishes the app without the owner's yes.

## Decisions

- A voice is a `VoiceSource` (`app/src/voice/source.ts`): it gives sound and word times in pieces. Pokka's Reaper on the phone is the default (`firstSpeaker`), and Emma if it is ever taken out, the PC is an extra, and a paid voice can be another. Its key must never be in the app.
- `narrator.ts` is the only thing that knows what is being said. Pages ask it. `in-turn.ts` keeps lines in the order they were asked for.
- No voice may need the graphics chip on the iPhone, because it stops when the phone is locked.
- No espeak or its word lists in the app: they are GPL. Never offer Pocket's voices Cosette and Jean.
- The voices on the iPhone are in `app/src/voice/on-phone`: Kokoro, Phonon and Pokka, each one download. Every list of voices has the same groups (`groups` in `source.ts`), across engines.
- Phonon doesn't tell when it says a word. `word-light.ts` works it out from the sound: half of the words within 0.04 s and 97 of 100 within 0.16 s, over 64 recordings. Kokoro is exact.
- Each line has a `language` (`domain/language.ts`). French lines go to `Choice.french`, which only Pokka has, or else to the iPhone's own French voice, and the others to the voice that was picked. French text isn't changed by `spoken.ts`, because Pokka reads its own numbers.
- Pokka is built from `pokka` on the Mac. It guesses the time of a word at first and gives it exactly at the end of the sentence, so `Take` lets a time move. It keeps its memory only while it is used: `applyVoice` lets the others rest.
- Pokka goes on with words of its own after a text as short as "que", or one without a mark at its end. `pokka/src/alone.rs` says such a word inside a short sentence and keeps only the word, and gives every line an end. Try a list of words with `cargo run --release --example words`.
- Voices from files (`domain/own-voice.ts`, `on-phone/own.ts`): a small `.safetensors` with `voice_latents` for Pokka, added on the page of voices or opened like any file. Its `__metadata__` says the name, accent, temperature, low cut, low shelf and pauses, and a voice that comes with the app can say the same in its file. `pokka/src/finish.rs` does that to the whole line and moves the times of the words. Never commit a voice that someone gave for themselves.
- `narrator.wake` goes on from the same word when a voice stopped while the phone was locked.
- Kokoro counts in steps of 25 ms (`wordTimes`). The word a sound belongs to goes along from `readAloud` on.
- A page with one column plays at once. With more, the owner taps the columns first. The PDF page itself is shown, and Text is a key.
- Where someone is says what a paste does. Everything on Home starts something new, and what was open waits in Recent. The Add key of what is open adds to it (`isAdding`). There is no choice for it on Home, because the owner found that confusing. Only whether something new cuts off what is read is a setting (`pasteMode`).
- The browser (`app/web.tsx`) shows websites as they are, with no tabs or bookmarks. Listen asks the page for its HTML once, with a key that has to come back (`ui/page-script.ts`), and `articleIn` reads it. Links into other apps stay shut. A link that doesn't come through offers the browser.
- Write is one sheet (`app/write.tsx`). `takeWritten` changes the same text in Recent instead of making a second one, and an unheard draft stays.
- React Compiler is on: a function that reads `desk` while a page is drawn has to get it as an argument, or its first answer is kept.
- Written text and spoken text are two things. `domain/spoken.ts` says short forms for every voice, and `sounds/same-spelling.ts` picks the sound of "read" or "wind" for Kokoro. Add a line to `tests/spoken.test.ts` for each mistake that is found.
- A place is named by where its line starts in the file (`placeAt` and `findPlace` in `domain/doc.ts`), never by its number, so another order or another way to cut sentences loses nothing.
- The last line can grow when the next page comes. Pages go through `PageLiner`, and `narrator.extend(lines, true)` says that more is coming.
- What a text was taken from is kept beside its pages, named after its first section.
- What reads the clock or the narrator while a page is drawn goes through `useNarrationPart`, or React Compiler keeps the first answer.
- Extras are off until they are switched on. A microphone that always listens is out.
- Extras live in `state/extras.ts`. A key of an extra only shows while it is on. `changeExtras` in `desk.ts` is the only way to change them, because lines and the voice follow. `desk.ts` puts `withSayings` around every list of lines it makes.
- Translating is Apple's (`modules/translator`, iOS 26.4, never on a simulator). Each word goes in with a time as its mark, because Apple says it carries those over, and `domain/phrases.ts` colors only what is sure. `domain/gloss.ts` is our own list of small words. All other words come from `assets/french/words.txt`, a dictionary made by `scripts/french-dictionary.py` from Wiktionary (`domain/dictionary.ts`), and only then from Apple. Word by word never shows a "?": what isn't known is filled in from the sentence. A tap there opens `ui/word-sheet.tsx`, the one place where a tap on a word doesn't move the voice.
- On Translate, `fitBoth` makes the letters of both languages smaller until they are in view together, never above the size in Settings, and A− and A+ go from there (`bothSteps`). Below 15 they scroll, with the word that is said in the middle. `narrator.preview` says something by itself and tells its word (`sample`), and the same light goes over what it means on the other side.
- "All text" on Translate (`ui/whole-view.tsx`, `state/whole.ts`, `domain/both.ts`) shows the whole text in both languages, one line under another, and is remembered. Only lines near the view are translated (`askFor`, and `forget` when they scroll away). The language of the text is read by the narrator itself, so it keeps its place and the lock screen, and the other one by `previewFrom`, which takes lines that come while it talks. There a tap on a French word opens its meanings, with a key to read from there, and a tap on an English line moves the voice. Word by word stays with one sentence.
- The name above a text is a key that changes it, so the keys below fit in one row on the closed iPhone Duo.
- A deck from Anki (`domain/deck.ts`, `storage/deck-file.ts`, added on My words or opened like any file) stays on the phone as it is, in `french-deck`, and only the parts that are needed are read from it (`domain/zip.ts`), because one can have 150 MB. What is recorded in it comes before a voice. Its words get a line under them in their own color, and in the popup what is from the deck has `onBarDeck` and is mixed with the dictionary by `domain/merged.ts`. Never commit a deck or a card of one: the owner's is a product that someone sells. Nothing goes to Google or ChatGPT without a tap.
- A tap always moves the voice. Holding a word selects it with Apple's own handles and menu (`modules/select-text` lies over the paragraph and has to look the same), and our keys take the place of the tools meanwhile. On a picture of a page the whole sentence is held.
- A comic is a `Reading` with `comic`. The Comic key on Home says so (`PictureKind`), Photo says that it isn't, and the camera, a paste or a share is guessed (`looksLikeComic`). There is no switch for it. `setComic` changes all pictures of a document. Each bubble is one paragraph, said in usual letters. Its order is cut at the widest gap (`comicOrder`). The picture never changes: covers and lines lie over it. Pages that move go through `putPages`, which keeps the voice at its word.
- What isn't read keeps its line: `asSaid` in `desk.ts` gives its words `say: ''` and `isSkipped`, for headers (`withoutHeaders`), footnotes and links, and sentences someone skipped. Taking a line out would move every place after it. `domain/page-rules.ts` has the rules.
- A picked order holds for the pages after it (`readingLike`). A box that was drawn is only for its page.
- Marks are places too (`state/marks.ts`), so they stay when the order changes.
- `isLater` in `desk.ts` decides if something new waits in `next`. `narrator.onEnd` opens the next one without closing the lock screen's session, and a time to sleep goes on counting. What waits can't ask, so its columns are guessed.
- The PC's page with the code has a port of its own that only the PC can use (`own` in `pc/server.py`), because what comes through Tailscale looks local. Never serve the page on the phone's port.
- Files from the PC wait in `pc/waiting` until the phone has opened them. Only with the key, and only IDs from the list.
- Repeats and gaps are made in `voice/take.ts` as sound, so they also work while the phone is locked.
- What comes up from the bottom is a `Sheet` (`ui/sheet.tsx`): it goes with a swipe down, a tap beside it or its key, and lies over the page, so no text moves. The first touch beside it only closes it. Messages go with a swipe down too. A swipe from the edge goes back on every page. No other swipes until the owner asks.
- The keys on Home are in the owner's order: Write, Comic, File, Photo, Camera, Web.
- What can be set is on `app/settings.tsx`, behind one key on Home. A new setting goes there or on a page behind one of its rows, not on Home. The keys for speed, skips and the screen are the same parts as in the bar that plays (`ui/listening.tsx`).
- Looks: Press Pause's nineteen themes, in `ui/palettes.ts`. Take colors and edges only from `useTheme`, `keyLook` and `boxLook`, and keys, boxes and rows from `ui/parts.tsx`, so every theme works. On the background use `onBackground`, not `text`. One box on a page is `isMain`. The light of a text is worked out in `ui/theme.ts` and `tests/themes.test.ts` checks that it is seen in each theme. On a PDF it keeps its own colors, because the page is white. Square raised keys, the pixel font for titles and keys. No rounded corners, gradients or emoji.
