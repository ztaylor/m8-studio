import { test } from "node:test";
import assert from "node:assert/strict";
import { catalog, prefix, score } from "../src/library.ts";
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
      assert.ok(c.chapters.length <= 8);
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
test("Slow Bloom keeps E and G, then A and C, in the same register", () => {
  const c = catalog.find((item) => item.id === "field");
  const voices = c.progression.map((i) =>
    padVoicing(palette[i], c.id).intervals.map(
      (v) => 57 + palette[i].offset + v,
    ),
  );
  assert.deepEqual(voices, [
    [60, 64, 67],
    [59, 64, 67],
    [57, 60, 64],
    [57, 60, 65],
  ]);
});
