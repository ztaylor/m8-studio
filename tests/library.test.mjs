import { gestures, hardwareKeys, explain } from "../src/hardware.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { catalog, prefix, score, isOriginalSketch } from "../src/library.ts";
import { palette, pattern, parts, startingChords } from "../src/song.ts";
test("the original M8 storage keys and musical arrangement survive the rename", () => {
  assert.equal(prefix("m8"), "m8-studio:");
  assert.equal(new Set(catalog.map((c) => prefix(c.id))).size, 7);
  assert.deepEqual(score(catalog[0]), {
    grid: pattern,
    tempo: 100,
    swing: 0,
    muted: [],
    chords: startingChords,
    arrangement: parts,
    style: "m8",
  });
});
for (const c of catalog.slice(1)) {
  test(
    c.name + " has guided, sourced exercises and a playable arrangement",
    () => {
      assert.equal(c.key, "A minor");
      assert.ok(c.chapters.some((ch) => ch.title === "A minor by ear"));
      assert.match(c.chapters.at(-1).title, /Your own/);
      const source =
        c.id === "deluge"
          ? /^https:\/\/delugecommunity\.com\//
          : c.id === "mpc"
            ? /^https:\/\/www\.(synthxl\.com|mpc-tutor\.com)\//
            : c.id === "digitakt"
              ? /^https:\/\/www\.elektron\.se\//
              : /^https:\/\/(assets\.)?teenage\.engineering\//;
      const ids = hardwareKeys(c.id);
      for (const key of ids) assert.ok(explain(c.id, key), key);
      assert.equal(
        new Set(c.lessons.map((l) => l.title)).size,
        c.lessons.length,
      );
      for (const lesson of c.lessons) {
        assert.match(lesson.link, source);
        assert.ok(lesson.steps.length >= 3);
        for (const s of lesson.steps) {
          for (const value of Object.values(s)) assert.ok(value);
          assert.match(s.source ?? lesson.link, source);
          for (const key of gestures(s.cue).flat())
            assert.ok(ids.includes(key), s.title + " " + key);
          assert.ok(
            [
              "tracks",
              "loop",
              "keys",
              "chords",
              "form",
              "stabs",
              "beat",
              "bass",
              "lead",
              "pads",
              "kit",
            ].includes(s.focus),
          );
        }
      }
      assert.equal(c.grid.length, 6);
      for (const row of c.grid) {
        assert.equal(row.length, 16);
        assert.ok(row.some(Boolean));
        assert.ok(row.every((n) => Number.isInteger(n) && n >= 0 && n < 128));
      }
      assert.equal(c.progression.length, 4);
      assert.ok(c.progression.every((i) => palette[i]));
      assert.equal(c.arrangement.length, 6);
      assert.deepEqual(
        c.layers.flatMap(([, layer]) => layer).sort(),
        [0, 1, 2, 3, 4, 5],
      );
      for (const section of c.arrangement) {
        for (const [, layer] of c.layers)
          assert.ok(
            layer.every(
              (n) => section.includes(n) === section.includes(layer[0]),
            ),
          );
      }
    },
  );
}
import { padVoicing } from "../src/song.ts";
test("Slow Bloom keeps A and C, then E and G, in the same register", () => {
  const c = catalog.find((item) => item.id === "field");
  const voices = c.progression.map((i) =>
    padVoicing(palette[i], c.id).intervals.map(
      (v) => 57 + palette[i].offset + v,
    ),
  );
  assert.deepEqual(voices, [
    [57, 60, 64],
    [57, 60, 65],
    [60, 64, 67],
    [59, 64, 67],
  ]);
});

test("Sun Cut pairs a low A with C E G and cuts the hook around the backbeat", () => {
  const c = catalog.find((item) => item.id === "ko");
  assert.deepEqual(padVoicing(palette[0], c.id).tones, ["C", "E", "G"]);
  assert.deepEqual(
    c.grid.map((row) => row.flatMap((v, j) => (v ? [j + 1] : []))),
    [
      [1, 7, 10, 16],
      [5, 13],
      [1, 3, 5, 7, 9, 11, 13, 15],
      [1, 7, 11],
      [3, 10],
      [4, 8, 12, 14, 15],
    ],
  );
  assert.deepEqual(c.grid[5].filter(Boolean), [69, 69, 72, 76, 69]);
});

test("only untouched 2.0 sketches are eligible for the new scores", () => {
  const field = catalog[1],
    ko = catalog[3];
  const old = structuredClone(ko.grid);
  old[0][15] = 0;
  old[4][9] = 0;
  old[4][10] = 57;
  old[5][7] = 76;
  old[5][13] = 0;
  assert.equal(isOriginalSketch(ko, old, ko.progression), true);
  assert.equal(isOriginalSketch(ko, old, [0, 0, 0, 5]), false);
  old[1][6] = 60;
  assert.equal(isOriginalSketch(ko, old, ko.progression), false);
  assert.equal(isOriginalSketch(field, field.grid, [2, 4, 0, 5]), true);
  assert.equal(isOriginalSketch(field, field.grid, [2, 4, 0, 4]), false);
});

import { scalePads, stepPosition, manuals, addenda } from "../src/samplers.ts";

test("16 Levels in A and folded Aeolian reach the same notes via different pads", () => {
  const mpc = scalePads("mpc");
  assert.deepEqual(
    mpc.slice(-4).map((p) => p.label),
    ["1", "2", "3", "4"],
  );
  assert.deepEqual(
    mpc
      .filter((p) => p.degree >= 0 && p.degree <= 7)
      .sort((a, b) => a.degree - b.degree)
      .map((p) => Number(p.label)),
    [1, 3, 4, 6, 8, 9, 11, 13],
  );
  assert.deepEqual(
    scalePads("digitakt").map((p) => p.degree),
    [7, 8, 9, 10, 11, 12, 13, 14, 0, 1, 2, 3, 4, 5, 6, 7],
  );
});
for (const id of ["mpc", "digitakt"]) {
  const c = catalog.find((course) => course.id === id);
  test(
    c.name +
      " links each gesture to the original model and maps the audible score to the right page",
    () => {
      assert.ok(c.chapters.length >= 11);
      const steps = c.lessons.flatMap((l) => l.steps);
      assert.ok(steps.length >= 140);
      for (const step of steps) {
        if (id === "mpc" && step.source === addenda) continue;
        const [manual, page] = step.source.split("#page=");
        assert.equal(manual, manuals[id]);
        const p = Number(page);
        assert.ok(id === "mpc" ? p >= 13 && p <= 179 : p > 0 && p <= 97);
      }
      const read = (bar, step, focus) =>
        stepPosition(id, bar, step, c.grid, c.progression, focus);
      const notes =
        id === "mpc"
          ? ["pad 6", "pad 2", "pad 11", "pad 1"]
          : ["NOTE 0", "NOTE -5", "NOTE -4", "NOTE +5"];
      for (const [bar, v] of c.progression.entries()) {
        assert.ok(
          read(bar, c.grid[3].findIndex(Boolean), "bass").endsWith(notes[bar]),
        );
        assert.ok(
          read(bar, c.grid[4].findIndex(Boolean), "stabs").endsWith(
            palette[v].name,
          ),
        );
      }
      if (id === "mpc") {
        assert.match(read(2, 15, "beat"), /003\.04\.72 · A01/);
        assert.match(read(0, 3, "lead"), /pad 8$/);
      } else {
        assert.match(read(3, 9, "lead"), /Page 4 · step 58 · NOTE \+7/);
        assert.match(read(0, 4, "beat"), /T1 \+ T2$/);
      }
    },
  );
}
