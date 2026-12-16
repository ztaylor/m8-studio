import assert from "node:assert/strict";
import { test } from "node:test";
import { catalog, score } from "../src/library.ts";
import { delugeNote, neonPresets, neonRoll, neonRowName } from "../src/neon.ts";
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
test("The four factory picks and alternative listening tests appear at sound selection", () => {
  const guided = c.lessons.filter((l) => l.group < 4).flatMap((l) => l.steps);
  const names = [
    "003 TR-909",
    "003 Synthwave Bass",
    "136 Synthwave Pad",
    "021 80s TV Lead",
  ];
  assert.deepEqual(
    neonPresets.map((p) => p.preset),
    names,
  );
  for (const { preset, bank, listen } of neonPresets) {
    const s = guided.find((s) => s.body.includes(preset));
    assert.ok(s?.cue.includes(bank.toUpperCase()), preset);
    assert.ok(s.cue.includes("SELECT") && s.cue.includes("AUD"));
    assert.equal(s.tip, listen);
  }
});
test("Deluge note rows use C3 for MIDI 60 and compensate for Synth 003's two octave drop", () => {
  assert.equal(delugeNote(60), "C3");
  assert.equal(neonRowName("lead", 69), "A3");
  assert.equal(neonRowName("chords", 57), "A2");
  const bass = [0, 1, 2, 3].map((b) => attacks("bass", b)[0][1]);
  assert.deepEqual(bass.map(delugeNote), ["A1", "F1", "C2", "G1"]);
  assert.deepEqual(
    bass.map((p) => neonRowName("bass", p)),
    ["A3", "F3", "C4", "G3"],
  );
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
    "A3 C4 E4 C4 B3",
    "A3 C4 F4 E4 C4",
    "G3 C4 E4 D4 C4",
    "G3 B3 D4 C4 B3",
  ].entries()) {
    assert.equal(lead[i].map((p) => neonRowName("lead", p)).join(" "), phrase);
    const step = steps.find((s) => s.body.includes(phrase));
    assert.ok(step, phrase);
    assert.equal(step.bar ?? 1, i + 1);
  }
});
