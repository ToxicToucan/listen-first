# Alter Vox

An iPhone app that reads to you. Paste some text, a link or a document, or share it to the app, and it starts reading at once with the word it is at lit up.

- **Paste and go.** One key reads what you copied: text, or the article behind a link. Everything on Home starts something new. The Add key of an open text puts the next section in it, like chapters.
- **Documents.** PDF, Word, EPUB, web pages, text files and photos of a page. A PDF opens as its own pages. When a page has columns, you tap them in the order you want to hear them, once for all pages. You can draw a box around what it should read, and two fingers make the page larger. Headers and page numbers that come back on every page are left out, and a tap reads one anyway.
- **Web and Write.** A small browser with a Listen key, for pages that need a sign-in or load late, and a sheet for words of your own.
- **Comics.** A key of their own on Home. The pages are read bubble by bubble, in rows of panels, or from the right for manga. A picture that came in as the wrong thing is changed under Order.
- **Find and keep.** Find looks for words, lists headings and pages, and has your marks with their notes. A paste can wait until what you hear is over, and Up next goes on by itself.
- **Tap a word to go there.** One key takes a wrong tap back. The arrows skip 5, 10, 15 or 30 seconds, there are six speeds, and the same keys are on the lock screen.
- **Says what is meant.** Money, dates, units and short forms are read as people say them, and "read", "wind" or "live" by what stands around them.
- **For the evening.** A sleep timer lets the sentence end and keeps your place.
- **Shortcuts.** "Go on listening", "Read what I copied" and "Read text aloud" work from the Action button and in Shortcuts.
- **Settings.** One key on Home has the voice, the colors, the speed, the size of the text, the buzz and the extras.
- **Backup.** One file with your texts, marks, kept words, lessons and own voices, saved where you want. Bringing it back only adds what isn't there. Decks from Anki stay out of it. It can also put a copy into a folder by itself.
- **Library.** One key goes on with the last text. On iPhone Duo, keys under the clock change the voice from any page and go back to the text or website you read last. Search looks in all texts, pins stay on top, a text can keep its own voice and speed, and what is deleted waits until you empty its page.
- **Colors.** The nineteen themes of Press Pause, or Beige by day and Midnight in dark mode.
- **Voices.** Twenty-nine from Kokoro, Phonon and Pokka run on the iPhone itself, without internet, in groups: British, American and French, men and women. Each sentence in French gets the French voice. Each can be heard before its download. A PC at home can lend it larger voices, and send it files and texts. The iPhone's own voices are always there. You can also add a voice of your own from a small file made for Pokka.
- **Extras.** All off until you switch them on.
  - *French*: a sentence in English with matching colors, the other language under each word and a literal version, a small dictionary for each word you tap, your own decks from Anki mixed in, a list of words and whole sentences to practice that goes to Anki, and French said two or three times, with a gap to say it yourself, or hidden until it is heard.
  - *Lessons*, a part of French: a course of 193 short lessons, from the first sounds to the grammar of B2, with twenty short stories. Each says why something is so, shows the French piece by piece with its literal English, and can be read, tapped or heard from start to end. Nothing is tested or counted.
  - *Today's French*, a box on Home: what is due from your words, the lesson to go on with, and a short story. *Stories* has sixteen more of them by level, each with a few new words. *Verbs* shows a verb in all its tenses, with the meaning and the sound of each form.
  - *Say it first*: you hear English, get a moment to say it in French, and then hear the answer. It asks the words you kept, a deck or the page that is open, and goes on while the phone is locked. No microphone is used.
  - *New, Learning, Known*: three keys for each French word. A text then says how much of it you know before you start, with its most useful new words on top, and what you are learning is asked more often.
  - *Say it like this*: names and words said your way.
  - *Recordings*: a podcast or another audio or video file, beside its text. The real recording plays in place of a voice, each word lights up as it is said, and everything on Translate works with it: tapping, looping, slowing down. Subtitles (SRT, VTT) count as a text. Without one, the iPhone writes down what it hears, offline, on iOS 26 and newer.
  - *Record yourself*: a Record key under a sentence on Translate. You hear yourself next to the French voice, without a score. The microphone is only on while you record.
  - *Send to other apps*: Google Translate, ChatGPT or the share menu, only when you tap.

Early work. Nothing is in a store. [The roadmap](docs/ROADMAP.md) has what might come next.

## What is where

| Folder | What |
|---|---|
| `app` | The iPhone app, in TypeScript with Expo. `app/modules` has the Swift. |
| `pokka` | What runs the Pokka voice, in Rust. The iPhone build makes `Pokka.xcframework` from it. |
| `pc` | The optional voices on a PC, in Python. |
| `.github/workflows` | The checks, and the builds for the iPhone. |

In `app/src`, each folder uses only the ones before it: `domain` (rules, no React), `files`, `translate`, `voice`, `storage`, `state`, `ui`, `app` (the screens).

## Trying it

```
cd app
npm ci
npm run check
npm run web
```

`npm run web` is a preview in a browser. Kokoro, Phonon and Pokka, the share sheet, translating, selecting and reading photos need the real app.

## Voices from your PC

1. Copy the folder `pc` to a Windows PC and double-click `start.cmd`. The first time it downloads several gigabytes.
2. It shows a code. Put the iPhone on the same Wi-Fi, or both on Tailscale, point its camera at the code and tap the link.
3. Allow private networks if Windows asks.

The voices also work away from home when both have [Tailscale](https://tailscale.com), signed in to the same account. Turn it on before you scan the code. Nothing has to be opened in the router, and nothing should be. If Windows holds the iPhone back, run this once on the PC: `tailscale serve --bg --tcp 8765 tcp://127.0.0.1:8765`. Never use Funnel for this, because that lets everyone in.

`drama.cmd` adds Drama 3, a much larger voice, for a PC with a big NVIDIA card. It downloads another 24.6 GB. It also speaks in a voice of your own: put a short recording in `pc/my-voices` as `Name.wav`, and what is said in it as `Name.txt`. Only use a voice you have the right to use.

The same page on the PC has a box for files, texts and links. They wait on the PC until you open Alter Vox and it finds the PC, and then go to the phone. If something is being read, they come after it.

What you read goes between the iPhone and that PC and nowhere else.

## License

[PolyForm Strict 1.0.0](LICENSE.md), also for [our own voices](app/assets/voices/pokka/LICENSE.md). [THIRD-PARTY.md](THIRD-PARTY.md) lists the work of others.
