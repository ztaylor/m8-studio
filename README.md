# M8 Studio

**Make a song on your Dirtywave M8, one phrase at a time.** Keep the trainer open beside your tracker and build _Night Drive_, a six-track synthwave piece in A minor. Start with an empty project, finish with a stereo WAV, then use the same tools to write something of your own.

**[Open the trainer](https://ztaylor.github.io/m8-studio/)** · [Download the offline HTML](https://github.com/ztaylor/m8-studio/releases/latest/download/M8-Studio.html) · [Report a lesson correction](https://github.com/ztaylor/m8-studio/issues/new?template=correction.yml)

[![M8 Studio showing the first Night Drive lesson with SHIFT and Up highlighted on a Model:02](docs/preview.png)](https://ztaylor.github.io/m8-studio/)

## Your first session

1. **Listen.** Select **Preview song** to hear the 58-second arrangement. Listen for the moment the bass enters and the space just before the hook returns.
2. **Play along.** Save any work you want to keep on your M8 before choosing **NEW**. Follow the highlighted keys in **Learn**. Click a key for its role, or open the map if you lose your place.
3. **Make one change.** Once the kick is playing, shorten its tail. When you add the bass, listen again. A sound that seemed too small alone can leave exactly the space the other part needs.

You'll need a browser with audio and an M8 to follow the hardware steps. The trainer is designed around **Model:02**. It runs without an account, a USB connection or a sample pack. The listening exercises also work with just a browser.

## Try this by ear

Open **Playground → Melody & chords**. Select row **4** and keep its note on **C**. Play **Am**, **F** and **C** in turn. That one note belongs to all three chords. Now choose **G** and move the C down to **B**. Listen for the tension easing.

In **Chord builder**, try **Am → Dm → F → Em**. Sing A over the first three chords and step down to G on the last. The builder gives you the phrase and transpose values for the bass and pad you make in the course. The **Pattern editor** lets you mute parts, move notes and compare straight and swung timing.

## The course

There are **32 lessons in 107 steps**. The first 24 take the song all the way to a render. You can jump to any lesson.

| Lessons | What you'll make           | What you'll learn on the M8                                   |
| ------- | -------------------------- | ------------------------------------------------------------- |
| 01–04   | Your first four bars       | Song, Chain, Phrase, instruments and shared references        |
| 05–07   | A drum groove              | Snare, noise hats, ghost notes and swing                      |
| 08–13   | A bassline and wide chords | A minor, hex transpose, Hypersynth, chord tones and envelopes |
| 14–17   | A hook and an answer       | Melody, rests, FX commands, tables and modulation             |
| 18–20   | A 24-bar arrangement       | Silent chains, cloning, variation and Live mode               |
| 21–24   | A finished mix             | Register, EQ, sends, limiting, rendering and bundles          |
| 25–28   | A library of sounds        | Wavetables, FM, recording, slicing and resampling             |
| 29–32   | Your next song             | Scales, chance, MIDI, custom settings and new progressions    |

**Reference** includes M8 key combinations, FX commands, a view map, a hex converter and links to the relevant manual pages. **Notebook** keeps your settings, lyric fragments and ideas beside the lessons where you saved them.

### Trainer shortcuts

| Keyboard           | Action                              |
| ------------------ | ----------------------------------- |
| ← / →              | Previous or next step               |
| / or ⌘ K or Ctrl K | Search lessons, keys and FX         |
| B / N              | Bookmark the lesson or write a note |
| ? / Esc            | Show shortcuts or close a dialog    |

These are computer shortcuts. Use the illustrated key combinations on the M8 itself.

## Offline use and saved work

Download [M8-Studio.html](https://github.com/ztaylor/m8-studio/releases/latest/download/M8-Studio.html) and open the saved file in a desktop browser. The file includes the course, audio engine, fonts and artwork. Links to external documentation need internet access. GitHub's source ZIP is for development.

Progress, notes, bookmarks, preferences, the edited pattern and the chord builder save in **local browser storage**. The app has no analytics or sync service. Use the same browser and address to resume. The website and downloaded file have separate storage, and some browsers restrict storage for local files. Clearing site data can erase your notes. Save your actual music on your M8.

## Accuracy and feedback

This is an independent learning project, unaffiliated with Dirtywave. The diagrams simplify the display and Web Audio approximates the musical parts. The trainer does not read your device, check your key presses or write M8 files. Patch values and musical choices are starting points.

The guide was checked on December 13, 2026 against the [Dirtywave operation manual 6.5.2](https://cdn.shopify.com/s/files/1/0455/0485/6229/files/m8_operation_manual_v20260421.pdf?v=1776791699) and [firmware changes through 6.6.5](https://github.com/Dirtywave/M8Firmware/blob/main/changelog.txt). Newer controls are marked in the lessons. See [Dirtywave’s downloads](https://dirtywave.com/pages/resources-downloads) for updates.

**Hardware feedback is especially welcome.** Browser tests cover the full course. A physical end-to-end playthrough is still needed. If a shortcut behaves differently, [report a correction](https://github.com/ztaylor/m8-studio/issues/new?template=correction.yml) with your model, firmware, lesson, step and starting view. For audio, layout or offline problems, [file a trainer bug](https://github.com/ztaylor/m8-studio/issues/new?template=bug.yml).

## Run from source

Use Node.js 24 and the pnpm version in [package.json](package.json).

```sh
git clone https://github.com/ztaylor/m8-studio.git
cd m8-studio
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Vite. The app uses React, TypeScript and the Web Audio API. No API keys or backend are required.

```sh
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:browser
```

The build type-checks the project and creates both a static site in `dist/` and the single-file `dist/M8-Studio.html`. See [testing and releases](docs/verification.md) for hosted checks and the publishing workflow.

To contribute, start with [lessons](src/course.ts), [reference entries](src/reference.tsx), [score and chord data](src/song.ts) or the [audio engine](src/audio.ts). For hardware changes, include the manual page, firmware note or observation that supports your edit.

## License and credits

The code and original lessons are [MIT licensed](LICENSE). Dirtywave’s documentation and firmware remain with their respective owners. The [Night Drive artwork](docs/artwork.md) was generated for this project. The [license notices](https://ztaylor.github.io/m8-studio/licenses.txt) for the app, fonts, icons and runtime dependencies are also embedded in the offline download.
