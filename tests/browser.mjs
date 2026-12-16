import { soundGuides } from "../src/soundGuides.ts";
import { bankInfo, bankPads, hasBank } from "../src/banks.ts";
import { unzipSync } from "fflate";
import { join } from "node:path";
import { gestures } from "../src/hardware.ts";
import { catalog } from "../src/library.ts";
import { chromium, expect } from "@playwright/test";
import { lessons, pageLink } from "../src/course.ts";
import { mkdir, readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
const browser = await chromium.launch();
const errors = [];
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  page.setDefaultTimeout(4000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("requestfailed", (r) => errors.push(r.url().slice(0, 100)));
  page.on("response", (response) => {
    if (response.status() >= 400)
      errors.push(response.status() + " " + response.url().slice(0, 100));
  });
  const url =
    process.env.TRAINER_URL || pathToFileURL("dist/Pocket-Tracks.html").href;
  if (!process.env.TRAINER_URL) await page.context().setOffline(true);
  await page.addInitScript(() => {
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (dest, ...args) {
      if (dest === this.context.destination) {
        const analyser = this.context.createAnalyser();
        connect.call(this, analyser);
        window.sounding = () => {
          const data = new Float32Array(analyser.fftSize);
          analyser.getFloatTimeDomainData(data);
          return data.some((v) => Math.abs(v) > 0.005);
        };
      }
      return connect.call(this, dest, ...args);
    };
  });
  await page.goto(url);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const click = (name) => button(name).click();
  const h1 = page.locator("h1");
  const checkSoundGuide = async (id) => {
    const guide = page.locator(".preset-guide");
    const { parts, title } = soundGuides[id];
    await expect(guide.locator("summary")).toContainText(title);
    await guide.locator("summary").click();
    await expect(guide.locator("strong")).toContainText(
      parts.map((p) => p.preset),
    );
    await expect(guide.locator("span")).toHaveText(parts.map((p) => p.listen));
    await page.setViewportSize({ width: 390, height: 844 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      id + " sounds",
    ).toBe(390);
    if (id === "deluge") await expect(guide).toContainText("Middle C is C3");
    await guide.getByRole("button").last().click();
    await expect(page.locator("article h2")).toHaveText(parts.at(-1).step);
    await click("Reference");
    await page.setViewportSize({ width: 1280, height: 800 });
  };
  const home = page.getByRole("link", { name: "Pocket Tracks home" });
  const courseLink = (id) => page.locator('.course-link[href="#' + id + '"]');
  await expect(h1).toHaveText("Choose your course.");
  await expect(page.locator(".course-card")).toHaveCount(catalog.length);
  await page.evaluate(() => document.fonts.ready);
  for (const c of catalog) {
    const link = courseLink(c.id);
    await expect(link).toContainText(c.lessons.length + " lessons");
    await expect(link).toBeInViewport({ ratio: 1 });
    await expect(link.locator('button,[tabindex="0"]')).toHaveCount(0);
    await click("Preview " + c.song);
    await page.waitForFunction(() => window.sounding?.());
    await expect(button("Stop " + c.song)).toBeVisible();
    await expect(page.locator(".course-card.is-playing")).toHaveCount(1);
  }
  await click("Stop " + catalog.at(-1).song);
  await expect(page.locator(".course-card.is-playing")).toHaveCount(0);
  await page.getByLabel("Preview volume").fill("0.4");
  for (const width of [320, 390, 768, 1110, 1440, 1280]) {
    await page.setViewportSize({ width, height: 768 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    for (const card of await page.locator(".course-card").all()) {
      expect(
        await card.evaluate(
          (el) =>
            el.querySelector(".course-action").getBoundingClientRect().top -
            el.querySelector(".lesson-count").getBoundingClientRect().bottom,
        ),
      ).toBeGreaterThanOrEqual(12);
    }
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await courseLink("ko").click();
  await expect(h1).toHaveText(catalog[3].lessons[0].title);
  await page.goBack();
  await expect(h1).toHaveText("Choose your course.");
  await page.goForward();
  await expect(h1).toHaveText(catalog[3].lessons[0].title);
  await home.click();
  await expect(courseLink("m8")).toBeVisible();
  await page.goto(url + "#m8");
  await expect(button("Switch course")).toContainText("Switch course");
  await click("Settings");
  await expect(page.getByLabel("Preview volume")).toHaveValue("0.4");
  await click("Close");
  await expect(h1).toHaveText(lessons[0].title);
  await expect(button("Next step")).toBeInViewport();
  // Catch missing subpath assets and accidental network dependencies offline.
  await page.evaluate(async () => {
    await document.fonts.ready;
    await document.querySelector(".brand img").decode();
    const cover = getComputedStyle(
      document.querySelector(".banner"),
    ).backgroundImage.match(/url\("([^"]+)"\)/);
    if (!cover) throw Error("No course artwork found");
    const img = new Image();
    img.src = cover[1];
    await img.decode();
  });
  await expect(page.locator(".hw-key.lit")).toHaveCount(2);
  await click("Preview song");
  await page.waitForFunction(() => window.sounding?.());
  await click("Stop preview");
  await click("Enlarge diagram");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Explain SHIFT" })
    .click();
  await expect(page.locator("dialog .key-help")).toBeVisible();
  await page.keyboard.press("Escape");
  await click("View map");
  await click("Chain");
  await expect(page.locator(".map-explain")).toContainText("16 phrases");
  await click("Show step");
  await click("Sketch");
  await page.getByLabel("Sketch title").fill("After the Rain");
  await page.getByLabel("Sketch tempo").fill("96");
  await page.getByLabel("Sketch groove").selectOption("1");
  await expect(page.locator(".tick-ruler span")).toHaveText([
    "7",
    "5",
    "7",
    "5",
  ]);
  await click("Insert A-4");
  await click("Draft row B");
  await click("Insert E-5");
  await click("Copy A to B");
  await page.getByLabel("Sketch chord").selectOption("5");
  await click("Insert F-5");
  await expect(page.locator(".sketch")).toContainText("TSP FC");
  await page.locator(".sketch-bars button").nth(2).click();
  await click("Hear bar");
  await page.waitForFunction(() => window.sounding?.());
  await page.locator(".sketch-bars button").first().click();
  await click("Loop 4 bars");
  await page.waitForFunction(() => window.sounding?.());
  await click("Section A");
  await expect(button("Draft row B")).toContainText("E-5");
  await click("Solo lead");
  await click("Stop");
  await click("Solo lead");
  const download = page.waitForEvent("download");
  await click("Row sheet");
  const file = await download;
  expect(file.suggestedFilename()).toBe("After the Rain.txt");
  expect(await readFile(await file.path(), "utf8")).toMatch(
    /96 BPM.*07 \/ 05.*Section A.*0 A-4.*B E-5.*Section B.*TSP FC.*B F-5/s,
  );
  await click("A minor");
  await click("Up one semitone");
  await expect(page.locator(".music-lab")).toContainText("+1 st");
  await click("Down one semitone");
  await click("Push ahead");
  await expect(page.locator(".tune-slots")).toContainText("Row 6");
  await click("M8");

  await click("Bookmark lesson");
  await click("Lesson notes");
  await page.getByRole("textbox").fill("Try 90 bpm");
  await click("Done");
  await click("Next step");
  await home.click();
  await page.reload();
  await expect(courseLink("m8")).toContainText("Resume");
  await page.locator(".resume-course").click();
  await page.reload();
  await expect(page.locator("article h2")).toHaveText(
    lessons[0].steps[1].title,
  );
  await click("Sketch");
  await expect(page.getByLabel("Sketch title")).toHaveValue("After the Rain");
  await click("Section B");
  await expect(button("Draft row B")).toContainText("F-5");
  await click("M8");
  await click("Notebook");
  await expect(page.getByRole("textbox")).toHaveValue("Try 90 bpm");
  await click("Learn");
  await click("Back");
  console.log(
    "Preview produced audio. Diagram, shortcuts, bookmarks, notes and resume passed.",
  );
  let count = 0;
  for (const [id, lesson] of lessons.entries()) {
    await expect(h1).toHaveText(lesson.title);
    for (const [idx, step] of lesson.steps.entries()) {
      await expect(page.locator("article h2")).toHaveText(step.title);
      await expect(
        page.locator(".study .device-stage,.study .harmony"),
      ).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      );
      expect(overflow, step.title).toEqual(false);
      if (step.example) {
        const lit = () =>
          page
            .locator(".study .hw-key.lit")
            .evaluateAll((keys) => keys.map((k) => k.dataset.key).sort());
        const expected = (k) =>
          [
            ...new Set(
              k
                .split(" ")
                .filter((x) => /^(SHIFT|OPTION|PLAY|EDIT|↑|↓|←|→)$/.test(x)),
            ),
          ].sort();
        expect(await lit(), step.title).toEqual(expected(step.keys));
        expect(
          await page
            .locator(".citations a")
            .evaluateAll((links) => links.map((v) => v.getAttribute("href"))),
        ).toEqual([
          ...(step.source ? [step.source] : []),
          ...step.pages.map(pageLink),
        ]);
        if (step.keys.includes("TOUCH"))
          await expect(page.locator(".touch-hint")).toBeVisible();
        if (step.title === "Find the second hit") {
          await page.locator(".m8-cues button").nth(1).click();
          expect(await lit()).toEqual(["SHIFT", "↑"]);
        }
        if (step.title === "Set a small brief") {
          await expect(page.locator(".banner")).toContainText("After the Rain");
          await click("Preview sketch");
          await page.waitForFunction(() => window.sounding?.());
          await click("Stop preview");
        }
      }
      if (step.view === "Harmony" && step.focus === "shared") {
        await page.locator(".chords button").nth(3).click();
        await expect(page.locator(".role")).toContainText("outside");
        await click("B-4");
        await expect(page.locator(".role")).toContainText("third");
        await click("All chords");
        await page.waitForFunction(() => window.sounding?.());
      }
      count++;
      await click(
        idx === lesson.steps.length - 1 ? "Complete lesson" : "Next step",
      );
    }
    if (lesson.title === "Render Night Drive")
      await click("Explore sound design");
    if (id === lessons.length - 1) await click("Stay here");
  }
  await expect(page.locator(".course-progress")).toContainText("100%");
  console.log(
    "Completed " +
      lessons.length +
      " lessons and " +
      count +
      " steps, including interactive ear exercises.",
  );
  await click("Playground");
  await click("Play loop");
  await page.waitForFunction(() => window.sounding?.());
  await click("Mute Kick");
  for (const part of soundGuides.m8.parts) {
    await click("Solo " + part.part);
    await expect(page.locator(".preset-listen")).toContainText(part.listen);
    await click("Solo " + part.part);
    await expect(page.locator(".preset-listen")).toHaveCount(0);
  }
  await click("Solo Bass");
  await click("Bass row 1");
  await expect(button("Bass row 1")).toHaveAttribute("aria-pressed", "true");
  await click("Stop");
  await click("Melody & chords");
  await page.getByLabel("Early notes").check();
  await click("Chord builder");
  await page.getByLabel("Chord 2", { exact: true }).selectOption("1");
  await expect(page.locator(".builder")).toContainText("00 03 06");
  await click("With hook");
  await page.waitForFunction(() => window.sounding?.());
  await click("A minor");
  await click("Push ahead");
  await page.waitForFunction(() => window.sounding?.());
  await click("Reference");
  await checkSoundGuide("m8");
  await click("Lessons");
  await page
    .getByLabel("Filter by chapter")
    .selectOption({ label: "Sample your world" });
  await page.locator(".filter input").fill("lazy chop");
  await page.locator(".control-guide button").first().click();
  await expect(page.locator("article h2")).toHaveText("Tap cuts in time");
  await click("Reference");
  await click("FX commands");
  await page.locator(".filter input").fill("ARP");
  await expect(page.locator(".entry").first()).toContainText("37");
  await click("Hex converter");
  await page.getByLabel("Hex", { exact: true }).fill("FC");
  await expect(page.locator(".hex")).toContainText("-4");
  await page.keyboard.press("Control+k");
  await page.locator("dialog input").fill("Your first kick");
  await page.locator("dialog .results button").first().click();
  await expect(h1).toHaveText("Your first kick");
  await click("Hear kick");
  await page.waitForFunction(() => window.sounding?.());
  await click("Stop");
  await page.setViewportSize({ width: 390, height: 844 });
  await click("Sketch");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await click("Section A");
  await expect(button("Draft row B")).toContainText("E-5");
  page.once("dialog", (d) => d.dismiss());
  await click("New sketch");
  await expect(button("Section B")).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await click("New sketch");
  await expect(button("Copy A to B")).toBeVisible();
  await expect(button("Draft row B")).not.toContainText("E-5");
  await click("M8");
  await click("Switch course");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.locator(".cover[aria-current=true]")).toHaveText(
    /Dirtywave M8/,
  );
  await page.keyboard.press("Escape");
  await click("Course outline");
  await expect(page.locator("aside")).toBeVisible();
  await click("Close navigation");
  for (const title of ["Learn", "Notebook", "Reference", "Playground"]) {
    await click(title);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      title,
    ).toBe(390);
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.evaluate(() => {
    localStorage.setItem("pocket-tracks:field:progression", "[2,4,0,5]");
    localStorage.setItem(
      "pocket-tracks:field:notes",
      JSON.stringify({ 0: "Keep this take" }),
    );
  });
  for (const c of catalog.slice(1)) {
    await click("Switch course");
    await click(c.name);
    await expect(h1).toHaveText(c.lessons[0].title);
    await expect(page.locator(".course-progress")).toContainText("0 of");
    await expect(button("Next step")).toBeInViewport();
    await click("Preview song");
    await page.waitForFunction(() => window.sounding?.());
    await click("Stop preview");
    if (c.id === "deluge") {
      await expect(button("Samples")).toHaveCount(0);
      const display = button("Use seven-segment display");
      await expect(display).toHaveText(/OLED/);
      await display.click();
      await page.reload();
      await expect(display).toHaveText(/7-seg/);
      await click("Enlarge diagram");
      await page.locator("dialog .deluge-display button").click();
      await page.keyboard.press("Escape");
      await expect(display).toHaveText(/OLED/);
      await expect(page.locator(".deluge-panel")).toBeVisible();
    }
    if (hasBank(c)) {
      await click("Samples");
      const deck = page.locator(".sample-deck");
      const { archive, rate } = bankInfo[c.id];
      const targets = bankPads(c);
      const pads = deck.locator("button");
      await expect(pads).toHaveCount(targets.length);
      async function getFile(name) {
        const wait = page.waitForEvent("download");
        await deck.locator('a[download="' + name + '"]').click();
        const file = await wait;
        expect(file.suggestedFilename()).toBe(name);
        return file;
      }
      const zip = await getFile(archive);
      const files = unzipSync(await readFile(await zip.path()));
      expect(Object.keys(files).length).toBe(targets.length + 1);
      const map = new TextDecoder().decode(files["MAP.TXT"]);
      expect(map).toContain(c.song);
      for (const [i, { target, file }] of targets.entries()) {
        const pad = pads.nth(i);
        await pad.click();
        await expect(pad).toHaveClass("played");
        await page.waitForFunction(() => window.sounding?.());
        // Check the one-shot finishes before requesting another file.
        // This also keeps rapid clicks below Chromium’s download limit.
        await expect(pad).not.toHaveClass("played");
        const wav = await readFile(await (await getFile(file)).path());
        expect(wav.equals(files[file]), file).toBe(true);
        expect(map).toContain(target.padEnd(5) + file);
        expect(wav.toString("ascii", 0, 4)).toBe("RIFF");
        expect(wav.readUInt32LE(4)).toBe(wav.length - 8);
        expect(wav.toString("ascii", 8, 16)).toBe("WAVEfmt ");
        expect(wav.readUInt16LE(20)).toBe(1);
        expect(wav.readUInt16LE(22)).toBe(1);
        expect(wav.readUInt32LE(24)).toBe(rate);
        expect(wav.readUInt16LE(34)).toBe(16);
        expect(wav.readUInt32LE(40)).toBe(wav.length - 44);
        let peak = 0;
        for (let j = 44; j < wav.length; j += 2)
          peak = Math.max(peak, Math.abs(wav.readInt16LE(j)));
        expect(peak, file).toBeCloseTo(0.79 * 32768, 0);
        expect(wav.readInt16LE(wav.length - 2)).toBe(0);
      }
      if (c.id === "ko") {
        const cuts = targets.slice(-4).map((p) => files[p.file].subarray(44));
        expect(new Set(cuts.map((p) => p.length)).size).toBe(1);
        expect(
          Buffer.concat(cuts).equals(files["SCCHOP.WAV"].subarray(44)),
        ).toBe(true);
      }
      if (process.env.BANK_DIR) {
        await mkdir(process.env.BANK_DIR, { recursive: true });
        await zip.saveAs(join(process.env.BANK_DIR, archive));
      }
      console.log(c.name, "verified", targets.length, "WAVs and", archive);
      await deck.locator("summary").click();
      await expect(deck.locator("li").first()).toBeVisible();
      await page.setViewportSize({ width: 390, height: 844 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(390);
      await page.setViewportSize({ width: 1280, height: 800 });
      await click("Hardware");
    }
    await page.locator(".te-key.lit").first().click();
    await expect(page.locator(".te-key.picked")).toHaveCount(1);
    await page.locator(".cue-strip button").last().click();
    const lit = () =>
      page
        .locator(".desk .control-map [data-control].lit")
        .evaluateAll((els) => els.map((el) => el.dataset.control).sort());
    expect(await lit()).toEqual(
      [...new Set(gestures(c.lessons[0].steps[0].cue).at(-1))].sort(),
    );
    await expect(page.locator(".control-map p b")).toBeVisible();
    await click("A minor");
    await expect(page.locator(".degrees")).toHaveText("ABCDEFGA");
    await click("Up one semitone");
    await click("Up one semitone");
    await expect(page.locator(".music-lab")).toContainText("B natural minor");
    await click("Bm");
    await page.waitForFunction(() => window.sounding?.());
    await page.getByTitle("Reset to A minor").click();
    await click("Dm");
    await page.locator(".tune-slots button").nth(2).click();
    await click(
      c.id === "ko"
        ? "Pad 4 · D"
        : c.id === "mpc"
          ? "Pad 6 · D"
          : c.id === "digitakt"
            ? "Trig 12 · D"
            : "Choose D",
    );
    await expect(page.locator(".music-lab")).toContainText("D is the root");
    await click("Push ahead");
    await expect(page.locator(".tune-slots")).toContainText("Step 7");
    await page.waitForFunction(() => window.sounding?.());
    // A finite phrase must finish unaided and become playable immediately.
    if (c.id === "ko") {
      await expect(page.locator(".music-lab")).toContainText("■ Stop");
      await expect(page.locator(".music-lab")).toContainText("▶ Together", {
        timeout: 8000,
      });
      await click("▶ Together");
      await page.waitForFunction(() => window.sounding?.());
    }
    await click("Hardware");
    await click("A minor");
    await expect(page.locator(".tune-slots button").nth(2)).toContainText(
      "Step 7D",
    );
    await click("Layer mixer");
    const { parts } = soundGuides[c.id];
    await expect(page.locator(".preset-lanes small")).toHaveText(
      parts.map((p) => p.preset),
    );
    for (const part of parts) {
      await click(part.part);
      await expect(page.locator(".preset-listen")).toHaveText(part.listen);
      await expect(button(part.part)).toHaveAccessibleDescription(
        part.bank + " " + part.preset,
      );
    }
    await page.setViewportSize({ width: 390, height: 844 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      c.id + " mixer",
    ).toBe(390);
    await page.setViewportSize({ width: 1280, height: 800 });
    await click(parts.at(-1).part);
    await expect(page.locator(".preset-listen")).toContainText("Tap again");
    await click("Play layers");
    await page.waitForFunction(() => window.sounding?.());
    await click(c.layers[0][0]);
    await expect(button(c.layers[0][0])).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await click("Stop");
    await click("Hardware");
    await click("Enlarge diagram");
    await expect(page.locator("dialog .desk")).toBeVisible();
    await page.keyboard.press("Escape");
    await click("Next step");
    await page.reload();
    await expect(page.locator("article h2")).toHaveText(
      c.lessons[0].steps[1].title,
    );
    await click("Back");
    let total = 0;
    for (const l of c.lessons) {
      for (const s of l.steps) {
        await expect(page.locator("article h2")).toHaveText(s.title);
        await expect(page.locator(".desk-display")).toBeVisible();
        await expect(page.locator(".citations")).not.toContainText("undefined");
        await expect(page.locator(".citations a")).toHaveAttribute(
          "href",
          s.source ?? l.link,
        );
        expect(await lit(), s.title).toEqual(
          [...new Set(gestures(s.cue).flat())].sort(),
        );
        if (s.focus === "keys" && total < 20) {
          await click("Play the notes");
          await page.locator(".pocket-piano button").first().click();
          await page.waitForFunction(() => window.sounding?.());
        }
        if (
          (c.id === "mpc" || c.id === "digitakt") &&
          l === c.lessons[1] &&
          s === l.steps[0]
        ) {
          await click("Drum pattern");
          await page.locator(".score-bars button").nth(2).click();
          await click("Kick step 11");
          await expect(page.locator(".step-position")).toContainText(
            c.id === "mpc" ? "003.03.48" : "Page 3 · step 43",
          );
        }
        if (
          c.id === "deluge" &&
          ["Change the first word", "Keep A and C", "Make six pulses"].includes(
            s.title,
          )
        ) {
          const part =
            s.focus === "lead"
              ? "Hook rhythm"
              : s.focus === "bass"
                ? "Bass pattern"
                : "Chord shapes";
          await click(part);
          const bars = page.locator(".neon-roll .score-bars button");
          await expect(bars.nth((s.bar ?? 1) - 1)).toHaveAttribute(
            "aria-pressed",
            "true",
          );
          await click(
            s.focus === "lead"
              ? "G3 column 1"
              : s.focus === "bass"
                ? "A3 column 7"
                : "F3 column 1",
          );
          await page.waitForFunction(() => window.sounding?.());
          await bars.last().click();
          await expect(bars.last()).toHaveAttribute("aria-pressed", "true");
          await click("Enlarge diagram");
          await expect(
            page.locator("dialog .neon-roll .score-bars button").last(),
          ).toHaveAttribute("aria-pressed", "true");
          await page.keyboard.press("Escape");
          await click(s.focus === "chords" ? "Hear changes" : "Hear part");
          await page.waitForFunction(() => window.sounding?.());
          await expect(bars.last()).toHaveAttribute("aria-pressed", "true");
          await click("Hardware");
        }
        if (c.id === "ko" && s.focus === "beat") {
          await click("Drum pattern");
          await click("Kick step 7");
          await expect(page.locator(".desk-display")).toContainText("1.2.3");
        }
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          ),
          s.title,
        ).toBe(false);
        await page.keyboard.press("ArrowRight");
        total++;
      }
      if (l.title === c.chapters[3].lessons.at(-1).title)
        await click("Try a remix");
    }
    await click("Stay here");
    await expect(page.locator(".course-progress")).toContainText("100%");
    await click("Playground");
    if (c.id === "field") {
      await expect(page.getByLabel("Chord 1", { exact: true })).toHaveValue(
        "0",
      );
      await click("Notebook");
      await expect(page.getByRole("textbox")).toHaveValue("Keep this take");
      await click("Playground");
    }
    await click("Play loop");
    await page.waitForFunction(() => window.sounding?.());
    await click("Mute Bass");
    await click("Kick step 2");
    await page.getByLabel("Chord 1", { exact: true }).selectOption("6");
    await click("Stop");
    await page.reload();
    await click("Playground");
    await expect(button("Kick step 2")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByLabel("Chord 1", { exact: true })).toHaveValue("6");
    await click("Reset");
    await click("Reference");
    await checkSoundGuide(c.id);
    if (["field", "xy", "deluge"].includes(c.id)) {
      for (const { preset } of parts) {
        await page.locator(".filter input").fill(preset);
        await expect(page.locator(".control-guide button")).toHaveCount(1);
      }
      await page.locator(".filter input").fill("");
    }
    const selector = page.getByLabel("Filter by chapter");
    await selector.selectOption("5");
    await expect(page.locator(".control-guide button")).toHaveCount(15);
    await selector.selectOption("-1");
    await page.locator(".filter input").fill(c.lessons[1].steps[0].title);
    await page.locator(".control-guide button").first().click();
    await expect(h1).toHaveText(c.lessons[1].title);
    await page.setViewportSize({ width: 390, height: 844 });
    await click("A minor");
    await click("Up one semitone");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      c.name + " music",
    ).toBe(390);
    for (const title of ["Learn", "Notebook", "Reference", "Playground"]) {
      await click(title);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        c.name + title,
      ).toBe(390);
    }
    await page.setViewportSize({ width: 1280, height: 800 });
    console.log(
      c.name +
        " passed " +
        c.lessons.length +
        " lessons, " +
        total +
        " steps, playback, controls, edits and resume.",
    );
  }
  await click("Switch course");
  await click("Dirtywave M8");
  await expect(page.locator(".course-progress")).toContainText("100%");
  await click("Notebook");
  await expect(page.getByRole("textbox")).toHaveValue("Try 90 bpm");
  await click("Switch course");
  await page.getByRole("link", { name: "Open course library" }).click();
  await expect(h1).toHaveText("Choose your course.");
  await expect(page.locator(".course-action")).toHaveText(
    catalog.map(() => "Review course"),
  );
  await page.goto(url + "#unknown");
  await expect(h1).toHaveText("Choose your course.");
  console.log(
    "Landing page, all seven previews, direct links, switcher, history and course progress passed.",
  );
  expect(errors).toEqual([]);
  console.log(
    "Playground, FX search, hex, keyboard search, track preview and 390px checks passed. No runtime or request errors.",
  );
} finally {
  await browser.close();
}
