import { gestures } from "../src/hardware.ts";
import { catalog } from "../src/library.ts";
import { chromium, expect } from "@playwright/test";
import { lessons } from "../src/course.ts";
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
  await click("Bookmark lesson");
  await click("Lesson notes");
  await page.getByRole("textbox").fill("Try 90 bpm");
  await click("Done");
  await click("Next step");
  await page.reload();
  await expect(page.locator("article h2")).toHaveText(
    lessons[0].steps[1].title,
  );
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
    await click("Choose instrument");
    await click(c.name);
    await expect(h1).toHaveText(c.lessons[0].title);
    await expect(page.locator(".course-progress")).toContainText("0 of");
    await expect(button("Next step")).toBeInViewport();
    await click("Preview song");
    await page.waitForFunction(() => window.sounding?.());
    await click("Stop preview");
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
    await click(c.id === "ko" ? "Pad 4 · D" : "Choose D");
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
  await click("Choose instrument");
  await click("Dirtywave M8");
  await expect(page.locator(".course-progress")).toContainText("100%");
  await click("Notebook");
  await expect(page.getByRole("textbox")).toHaveValue("Try 90 bpm");
  expect(errors).toEqual([]);
  console.log(
    "Playground, FX search, hex, keyboard search, track preview and 390px checks passed. No runtime or request errors.",
  );
} finally {
  await browser.close();
}
