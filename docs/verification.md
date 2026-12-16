# Testing and releases

## Local checks

Use Node.js 24 and the pnpm version pinned in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm exec prettier --check src tests scripts
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:browser
```

Unit tests cover the course structure, score, arrangement, rhythm, chord transpositions, original Playground defaults and controls for every gesture. Playwright opens the standalone file with networking disabled. It checks all seven covers and song previews, instrument links, navigation history, saved progress and the course switcher. It also checks the artwork and audio signal, visits each lesson and exercises notes, bookmarks, practice tools, search and mobile navigation. For every Deluge, Akai, Elektron and Teenage Engineering step and every M8 workshop and independent project step, the suite checks the highlighted controls and source links. It tests separate M8 sketch sections, single-bar playback, solo, row sheet downloads, saved edits after reload and the reset confirmation. It compares the drum grid with MPC clock positions and Digitakt pages. On Deluge it switches the display type and auditions rows in the score. Unit tests compare pitch, attack positions, chord lengths and voicings across the four bars. It plays all 29 samples across MPC2000, Digitakt I and K.O. II, downloads each WAV and compares its bytes against the ZIP. It checks PCM headers, sample rates, peak levels, pad maps and the four equal sections of the K.O. II chop source. It also changes keys, chords and timing in the listening exercise. These checks cannot confirm the steps on hardware or match browser timbres to the device.

The sound guide tests cover the OP browser paths and destination keys, K.O. II factory slot digits and the sampler banks’ pitches and chord order. The browser suite checks Reference for all seven instruments, solos each part to reveal its listening test and searches for the OP and Deluge presets.

For a hosted build, start `pnpm preview --host 127.0.0.1 --port 4173` in a separate terminal and run the browser suite against that URL.

```sh
TRAINER_URL=http://127.0.0.1:4173/ pnpm test:browser
```

## Hardware review

- On OP-1 field, save any edited slots first. Load the four sounds from **Reference → Slow Bloom**. Check that Drum 1 leaves Synth 1 intact. Compare A C E and A C F, test the low F through your speakers and find the three drum keys by ear.
- On OP-XY, check the category names against **Reference → Polar Drift**. Listen to the stock kit on low F, G and C♯. Load dielectric directly on track 8 and check its octave over the sustained pad. Record any template or OS differences.
- On K.O. II, check the library against 018, 121, 216, 408 and 502 before assigning them. Use the alternative listening tests on a personalized library. Check the notes on pads 1, 2 and 3 against A B C in KEYS.
- On the original Digitakt, check the three named drum examples against the available samples. On both samplers try a different A2 and A4, then play back the original bass and melody patterns.

Before recommending a new lesson or firmware change, check the corresponding manual page and changelog. If you have a device, keep a backup of your current song and try the changed steps on a fresh project.

- Compare the full diagram and each isolated gesture with the device. Check the numbered module, track, step and musical keys separately on OP-XY. On K.O. II check pad 1 against A and pads 2 and 3 against B and C before following numbered pitch examples.
- On M8, use a copy of Night Drive for the workshops. Test 06 / 06 and 07 / 05 with the same phrase. Enter both sections of a Sketch row sheet on chromatic scale 00 and compare the bass and chord roots. Check the release of a sustained note separately.
- On K.O. II, use EP Sample Tool to load Sun Cut into free sample slots. Compare the C1 single note with the C2 chord. On a fresh group, compare four EQU slices of SCCHOP with the four separate cuts.
- On an original MPC2000, check the OS version, boot and save media. Load Velvet Line from a separate disk. Verify A01–09 with 16 Levels off, then the bass map with original pad 6 and lead map with original pad 1. Verify the arrangement from a clean reload of the saved APS, sounds and ALL files.
- On a first-generation Digitakt, send Glass Signal with Transfer and load all nine samples into a new project. Verify the four sample slots used on T5, folded scale calibration, bar-by-bar pitch offsets, song mutes and END behavior. Check both USB and analog stereo recording where available.
- On community Deluge 1.3.0, start with a card containing the usual kits and presets. Follow Neon Tide through Print Neon Tide without loading a pack or sampling. Check scale selection, four-bar clip lengths, row pitches and the effect of switching from Session to Arranger. Verify bar 17 returns on time and the stereo export contains all 24 bars and the last tail. Check OLED and seven-segment readouts where possible.
- Compare Kit 003 and Synths 003, 136 and 021 against **Reference → Neon Tide · Factory presets**. Check KICK, SNAR and HATC on the kit. Audition the A3 row on each of the bass and lead and listen for the two-octave separation. Substitute a different bass by ear and repeat the same pattern of row movements.
- Verify key order, track numbers and view names. Record your model and firmware.
- Check that bass and chords land together and a cloned variation leaves the original intact.
- Listen through the transition into the break and back. Check that all layers stay aligned.
- Render or record the mix and listen to the beginning, the last bar and the effect tails. Keep test recordings and personal projects out of the repository.

## Publishing

The [site workflow](../.github/workflows/site.yml) runs the tests on pull requests and pushes to `main`. It serves the production build under `/pocket-tracks/` to catch incorrect asset paths. Successful builds from `main` publish through GitHub Pages. In a fork, select **GitHub Actions** as the Pages source and update the project URLs before publishing.

For a release, check the version in `package.json`, build from the intended commit and run both browser checks. Set `BANK_DIR` to save copies of the tested browser downloads.

```sh
BANK_DIR=dist/banks pnpm test:browser
```

Attach `dist/Pocket-Tracks.html` and the three ZIPs from `dist/banks` to the versioned GitHub release. Keep the HTML filename unchanged so the README points to the latest release. The bank links in the README and the fallback in `src/Samples.tsx` point to a specific release. Update those links if the banks change. Confirm that each downloaded file matches the tested copy and that the HTML opens with networking disabled.
