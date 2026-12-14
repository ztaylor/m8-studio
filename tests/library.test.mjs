import { gestures, hardwareKeys, explain } from "../src/hardware.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { catalog, prefix, score, isOriginalSketch } from "../src/library.ts";
import { palette, pattern, parts, startingChords } from "../src/song.ts";
test("the original M8 storage keys and musical arrangement survive the rename", () => {
  assert.equal(prefix("m8"), "m8-studio:");
  assert.equal(new Set(catalog.map((c) => prefix(c.id))).size, 4);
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
      const ids = hardwareKeys(c.id);
      for (const key of ids) assert.ok(explain(c.id, key), key);
      assert.equal(
        new Set(c.lessons.map((l) => l.title)).size,
        c.lessons.length,
      );
      for (const lesson of c.lessons) {
        assert.match(
          lesson.link,
          /^https:\/\/(assets\.)?teenage\.engineering\//,
        );
        assert.ok(lesson.steps.length >= 3);
        for (const s of lesson.steps) {
          for (const value of Object.values(s)) assert.ok(value);
          assert.match(
            s.source ?? lesson.link,
            /^https:\/\/(assets\.)?teenage\.engineering\//,
          );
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
