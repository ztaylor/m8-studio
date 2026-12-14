import { test } from "node:test";
import assert from "node:assert/strict";
import {
  copyAnswer,
  emptySketch,
  sketchMix,
  sketchBar,
  sketchText,
} from "../src/sketch.ts";
import { pattern, palette, letter, pitch } from "../src/song.ts";
test("every sketch chord translates into the same M8 bass, transposition and Hypersynth voicing", () => {
  for (const [n, chord] of palette.entries()) {
    const bar = sketchBar({ ...emptySketch, chords: [n] }, 0);
    const signed = (parseInt(bar.tsp, 16) << 24) >> 24;
    assert.equal(chord.offset, signed);
    assert.equal(bar.bass.replace(/-\d/, ""), chord.tones[0]);
    assert.equal(bar.root.replace(/-\d/, ""), chord.tones[0]);
    assert.deepEqual(
      bar.intervals
        .split(" ")
        .map((x) => letter(57 + signed + parseInt(x, 16))),
      chord.tones,
    );
  }
});
test("the row sheet, A and B and the playback data agree without editing the original song", () => {
  const draft = structuredClone(emptySketch);
  draft.name = "After the Rain";
  draft.swing = 1;
  draft.melody[1][11] = 69;
  draft.answer = copyAnswer(draft);
  draft.answer.chords[1] = 1;
  draft.answer.melody[1][11] = 77;
  draft.answer.melody[3][15] = 81;
  assert.equal(sketchMix(draft).leadBars[1][11], 69);
  const variation = sketchMix(draft, true, true);
  assert.equal(variation.leadBars[1][11], 77);
  assert.equal(variation.leadBars[3][15], 81);
  assert.deepEqual(variation.muted, [0, 1, 2, 3, 4]);
  assert.deepEqual(variation.chords, [0, 1, 3, 4]);
  assert.equal(variation.swing, 1);
  const [a, b] = sketchText(draft).split("Section B");
  assert.match(
    a,
    /After the Rain.*07 \/ 05.*Section A.*F-2.*TSP FC.*F-3   00 04 07.*B A-4/s,
  );
  assert.match(b, /B°.*B-2.*TSP 02.*B-3   00 03 06.*B F-5.*F A-5/s);
  assert.ok(!a.includes("F A-5"));
  assert.equal(emptySketch.melody.flat().some(Boolean), false);
  assert.equal(pattern[5][0], 69);
  assert.equal(pitch(3, 45, 1), 41);
});
