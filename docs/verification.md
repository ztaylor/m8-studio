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

Unit tests cover the course structure, score, arrangement, rhythm and chord transpositions. Playwright opens the standalone file with networking disabled, checks the artwork and audio signal, visits each lesson and exercises notes, bookmarks, practice tools, search and mobile navigation. These checks cannot confirm the steps on hardware or match browser timbres to the device.

For a hosted build, start `pnpm preview --host 127.0.0.1 --port 4173` in a separate terminal and run the browser suite against that URL.

```sh
TRAINER_URL=http://127.0.0.1:4173/ pnpm test:browser
```

## Hardware review

Before recommending a new lesson or firmware change, check the corresponding manual page and changelog. If you have a device, keep a backup of your current song and try the changed steps on a fresh project.

- Verify key order, track numbers and view names. Record your model and firmware.
- Check that bass and chords land together and a cloned variation leaves the original intact.
- Listen through the transition into the break and back. Check that all layers stay aligned.
- Render or record the mix and listen to the beginning, the last bar and the effect tails. Keep test recordings and personal projects out of the repository.

## Publishing

The [site workflow](../.github/workflows/site.yml) runs the tests on pull requests and pushes to `main`. It serves the production build under `/pocket-tracks/` to catch incorrect asset paths. Successful builds from `main` publish through GitHub Pages. In a fork, select **GitHub Actions** as the Pages source and update the project URLs before publishing.

For an offline release, build from a clean checkout of the intended commit, check the version in `package.json`, run both browser checks and attach `dist/Pocket-Tracks.html` to a versioned GitHub release. Keep the file name unchanged so the README download link always points to the latest release. Confirm the downloaded file matches the tested one and opens with networking disabled.
