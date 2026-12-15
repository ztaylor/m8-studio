import assert from "node:assert/strict";
import { test } from "node:test";
import { catalog, score } from "../src/library.ts";
import { neonRoll } from "../src/neon.ts";
import { padShortcuts } from "../src/delugeControls.ts";
const c = catalog.find((course) => course.id === "deluge");
const attacks = (part, bar) =>
  neonRoll(part, bar)
    .flatMap((row) =>
      row.cells.flatMap((v, i) => (v === 2 ? [[i + 1, row.pitch]] : [])),
    )
    .sort((a, b) => a[0] - b[0]);
test("Neon Tide reaches a stereo mixdown using existing sounds before any sampling workshop", () => {
  assert.equal(c.os, "1.3.0");
  assert.equal(c.tempo, 108);
  const guided = c.lessons.filter((l) => l.group < 4);
  assert.equal(guided.at(-1).title, "Print Neon Tide");
  assert.equal(guided.length, 19);
  assert.match(guided.at(-1).steps[1].body, /Export Mixdown/);
  assert.doesNotMatch(
    JSON.stringify(guided),
    /download the|transfer the|USB audio|SHIFT\+KIT|SHIFT\+REC/i,
  );
  assert.ok(c.lessons.length >= 50);
  assert.equal(c.lessons.filter((l) => l.group === 5).length, 5);
  assert.ok(
    c.lessons.every((l) =>
      l.steps.every((s) => s.source.startsWith("https://delugecommunity.com/")),
    ),
  );
  assert.equal(
    new Set(Object.values(padShortcuts).map(([, x, y]) => x + "," + y)).size,
    Object.keys(padShortcuts).length,
  );
  for (const [, x, y] of Object.values(padShortcuts))
    assert.ok(1 <= x && x <= 16 && 1 <= y && y <= 8);
});
test("All four Deluge screens and the preview use the notes, timing and voicings taught in the guide", () => {
  const { leadBars, arrangement } = score(c);
  assert.deepEqual(
    arrangement.map((row) =>
      c.layers
        .filter(([, tracks]) => row.includes(tracks[0]))
        .map(([label]) => label)
        .join(" "),
    ),
    [
      "Pad",
      "Kit Bass Pad",
      "Kit Bass Pad Hook",
      "Bass Pad",
      "Kit Bass Pad Hook",
      "Pad",
    ],
  );
  const lead = [
    [69, 72, 76, 72, 71],
    [69, 72, 77, 76, 72],
    [67, 72, 76, 74, 72],
    [67, 71, 74, 72, 71],
  ];
  const pads = [
    [57, 60, 64],
    [57, 60, 65],
    [60, 64, 67],
    [59, 62, 67],
  ];
  for (let i = 0; i < 4; i++) {
    assert.deepEqual(leadBars[i].filter(Boolean), lead[i]);
    assert.deepEqual(
      attacks("lead", i),
      [1, 4, 7, 11, 14].map((step, n) => [step, lead[i][n]]),
    );
    assert.deepEqual(
      attacks("bass", i),
      [1, 4, 7, 9, 12, 15].map((step) => [step, [45, 41, 48, 43][i]]),
    );
    assert.deepEqual(
      attacks("chords", i).reverse(),
      pads[i].map((pitch) => [1, pitch]),
    );
    for (const row of neonRoll("chords", i).filter((r) => r.cells[0])) {
      assert.deepEqual(row.cells, [2, ...Array(11).fill(1), 0, 0, 0, 0]);
    }
  }
  const steps = c.lessons.flatMap((l) => l.steps);
  for (const [i, phrase] of [
    "A4 C5 E5 C5 B4",
    "A4 C5 F5 E5 C5",
    "G4 C5 E5 D5 C5",
    "G4 B4 D5 C5 B4",
  ].entries()) {
    const step = steps.find((s) => s.body.includes(phrase));
    assert.ok(step, phrase);
    assert.equal(step.bar ?? 1, i + 1);
  }
});
