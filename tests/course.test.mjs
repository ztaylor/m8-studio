import test from "node:test";
import assert from "node:assert/strict";
import { chapters, lessons, pageLink, views } from "../src/course.ts";
import {
  eventAt,
  form,
  hex,
  melodyGrid,
  note,
  pattern,
  parts,
  pitch,
  palette,
  scale,
  songLength,
  triads,
  letter,
} from "../src/song.ts";
test("each lesson has source pages, keys or an ear exercise, and a diagram", () => {
  assert.equal(chapters.length, 8);
  assert.equal(new Set(lessons.map((l) => l.title)).size, lessons.length);
  for (const l of lessons) {
    assert.ok(l.steps.length >= 3);
    assert.ok(l.pages.length > 0);
    for (const page of l.pages) assert.ok(page > 0 && page <= 91);
    for (const s of l.steps) {
      assert.ok(views.includes(s.view));
      assert.ok(s.body && s.tip && s.title);
      assert.ok(s.keys || ["Harmony", "Chords"].includes(s.view));
      assert.equal(s.body.split("**").length % 2, 1);
    }
  }
  assert.ok(pageLink(38).endsWith("#page=45"));
});
test("phrase rows and note names agree with the course", () => {
  assert.equal(hex(12, 1), "C");
  assert.deepEqual(
    pattern.flatMap((row, i) =>
      i === 0 ? row.flatMap((v, j) => (v ? [j] : [])) : [],
    ),
    [0, 4, 8, 12],
  );
  assert.deepEqual(pattern[5].filter(Boolean).map(note), [
    "A-4",
    "C-5",
    "E-5",
    "C-5",
    "A-4",
  ]);
  assert.deepEqual(
    [0, 1, 2, 3].map((b) => note(pitch(3, 45, b))),
    ["A-2", "F-2", "C-3", "G-2"],
  );
  assert.deepEqual(
    [-4, 3, -2].map((n) => hex(n)),
    ["FC", "03", "FE"],
  );
});
test("24 bars of aligned chains with explicit silent references", () => {
  assert.equal(songLength, 57.6);
  assert.equal(form.length * 4, 24);
  form.forEach((row, r) =>
    row.forEach((chain, tr) => {
      assert.equal(parts[r].includes(tr) ? hex(tr) : "06", chain);
      assert.equal(
        Boolean(
          eventAt(pattern, tr, r * 64 + pattern[tr].findIndex(Boolean), true),
        ),
        chain !== "06",
      );
    }),
  );
});
test("scale exercise uses the course chord tones and preserves pitches when changing rhythm", () => {
  const pitches = [69, 72, 71, 69];
  assert.deepEqual(
    [0, 1, 2, 3].map((i) =>
      [0, i === 0 ? 3 : 4, 7].map((n) => letter(pitch(4, 57, i) + n)),
    ),
    triads,
  );
  for (const chord of triads)
    for (const n of chord) assert.ok(scale.map(letter).includes(n));
  const early = melodyGrid(pitches, true)[5];
  assert.deepEqual(
    early.filter(Boolean),
    melodyGrid(pitches, false)[5].filter(Boolean),
  );
  assert.deepEqual(
    early.flatMap((v, i) => (v ? [i] : [])),
    [0, 3, 6, 12],
  );
});

test("every chord uses scale notes and lands on the same root as its transposed bass phrase", () => {
  for (const ch of palette) {
    assert.ok(ch.tones.every((t) => scale.map(letter).includes(t)));
    assert.equal(
      (ch.ph === "05" ? 53 : 57) + ch.padOffset,
      45 + ch.offset + 12,
    );
  }
});
