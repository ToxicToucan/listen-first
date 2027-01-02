# Alter Vox

An iPhone app that reads to you. Paste some text, a link or a document, or share it to the app, and it starts reading at once with the word it is at lit up.

- **Paste and go.** One key reads what you copied: text, or the article behind a link. Each paste starts new, or adds the next section, like chapters.
- **Documents.** PDF, Word, EPUB, web pages, text files and photos of a page. A PDF opens as its own pages. When a page has columns, you tap them in the order you want to hear them.
- **Tap a word to go there.** One key takes a wrong tap back. The arrows skip 5, 10, 15 or 30 seconds, there are six speeds, and the same keys are on the lock screen.
- **Says what is meant.** Money, dates, units and short forms are read as people say them, and "read", "wind" or "live" by what stands around them.
- **For the evening.** A sleep timer lets the sentence end and keeps your place.
- **Shortcuts.** "Go on listening", "Read what I copied" and "Read text aloud" work from the Action button and in Shortcuts.
- **Colors.** The nineteen themes of Press Pause, or Beige by day and Midnight in dark mode.
- **Voices.** Twenty-nine from Kokoro, Phonon and Pokka run on the iPhone itself, without internet, in groups: British, American and French, men and women. Each sentence in French gets the French voice. Each can be heard before its download. A PC at home can lend it larger voices. The iPhone's own voices are always there.

Early work. Nothing is in a store. [The roadmap](docs/ROADMAP.md) has what might come next.

## What is where

| Folder | What |
|---|---|
| `app` | The iPhone app, in TypeScript with Expo. `app/modules` has the Swift. |
| `pokka` | What runs the Pokka voice, in Rust. The iPhone build makes `Pokka.xcframework` from it. |
| `pc` | The optional voices on a PC, in Python. |
| `.github/workflows` | The checks, and the builds for the iPhone. |

In `app/src`, each folder uses only the ones before it: `domain` (rules, no React), `files`, `voice`, `storage`, `state`, `ui`, `app` (the screens).

## Trying it

```
cd app
npm ci
npm run check
npm run web
```

`npm run web` is a preview in a browser. Kokoro, Phonon and Pokka, the share sheet and reading photos need the real app.

## Voices from your PC

1. Copy the folder `pc` to a Windows PC and double-click `start.cmd`. The first time it downloads several gigabytes.
2. It shows a code. Put the iPhone on the same Wi-Fi, point its camera at the code and tap the link.
3. Allow private networks if Windows asks.

`drama.cmd` adds Drama 3, a much larger voice, for a PC with a big NVIDIA card. It downloads another 24.6 GB. It also speaks in a voice of your own: put a short recording in `pc/my-voices` as `Name.wav`, and what is said in it as `Name.txt`. Only use a voice you have the right to use.

What you read goes from the iPhone to that PC and nowhere else.

## License

[PolyForm Strict 1.0.0](LICENSE.md), also for [our own voices](app/assets/voices/pokka/LICENSE.md). [THIRD-PARTY.md](THIRD-PARTY.md) lists the work of others.
