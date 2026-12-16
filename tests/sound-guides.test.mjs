import assert from "node:assert/strict";
import test from "node:test";
import { catalog } from "../src/library.ts";
import { names } from "../src/song.ts";
import { bankPads } from "../src/banks.ts";
import { soundGuides } from "../src/soundGuides.ts";

const steps = (id) =>
  catalog.find((c) => c.id === id).lessons.flatMap((l) => l.steps);

test("Every song covers its six voices, in mixer order, with a listening test for each layer", () => {
  for (const course of catalog) {
    const { parts } = soundGuides[course.id];
    for (const { step } of parts) {
      const targets = course.lessons.flatMap((l) =>
        l.steps.filter((s) => s.title === step),
      );
      assert.equal(targets.length, 1, course.name + " · " + step);
    }
    const lanes =
      course.id === "m8" ? names.map((part, i) => [part, [i]]) : course.layers;
    assert.deepEqual(
      parts.map(({ part, tracks }) => [part, tracks]),
      lanes,
    );
    assert.deepEqual(parts.flatMap((p) => p.tracks).sort(), [0, 1, 2, 3, 4, 5]);
    assert.equal(new Set(parts.map((p) => p.listen)).size, parts.length);
    for (const p of parts) assert.ok(p.preset && p.listen.trim() && p.bank);
  }
});

test("OP selection steps pair the browser path, physical destination and listening exercise", () => {
  for (const [id, picks] of Object.entries({
    field: [
      ["Dimension → pad", "SYNTH|SHIFT+N1"],
      ["FM → sub bass", "SYNTH|SHIFT+N2"],
      ["DBox → LO-FI", "DRUM|SHIFT+N1"],
      ["Dimension → celesta", "SYNTH|SHIFT+N3"],
    ],
    xy: [
      ["drum → boop", "INSTRUMENT|SHIFT+T1"],
      ["bass → shoulder", "INSTRUMENT|SHIFT+T3"],
      ["strings → draemy", "INSTRUMENT|SHIFT+T7"],
      ["pluck → dielectric", "INSTRUMENT|SHIFT+T8"],
    ],
  })) {
    for (const [i, [preset, shortcut]] of picks.entries()) {
      const s = steps(id).find((s) => s.body.includes(preset));
      assert.equal(soundGuides[id].parts[i].preset, preset);
      assert.ok(s?.cue.startsWith(shortcut + "|K1 K2"), preset);
      assert.equal(s.tip, soundGuides[id].parts[i].listen);
    }
  }
});

test("Sun Cut factory slot digits map to pads without changing the bank alternative", () => {
  for (const [name, target, file] of [
    ["018 kick thud", "A P1", "SCKICK"],
    ["121 snare vinyl", "P2", "SCSNR"],
    ["216 crunch hat 2", "P3", "SCHAT"],
    ["408 e bass pick", "B P1", "SCBASS"],
    ["502 wurli clean", "C P1", "SCKEYS"],
  ]) {
    const s = steps("ko").find((s) => s.body.includes(name));
    const digits = name
      .slice(0, 3)
      .split("")
      .map((n) => "P" + n)
      .join(" ");
    assert.ok(s?.cue.includes(target + "|SOUND+" + digits), name);
    assert.ok((s.body + s.tip).includes(file));
  }
});

test("Melodic sampler recommendations keep the original tuning and chord file order", () => {
  for (const c of catalog.filter(
    (c) => c.id === "mpc" || c.id === "digitakt",
  )) {
    const { parts } = soundGuides[c.id];
    const files = bankPads(c);
    for (const [track, note] of [
      [3, "A2"],
      [5, "A4"],
    ]) {
      const p = parts.find((p) => p.tracks.includes(track));
      assert.ok(
        p.preset.includes(
          files.find((f) => f.voice.track === track).file.slice(0, -4),
        ),
      );
      assert.ok(p.preset.includes(note));
    }
    const chord = parts.find((p) => p.tracks.includes(4));
    assert.ok(
      chord.bank.endsWith(
        files
          .slice(4, 8)
          .map((f) => f.file.slice(0, -4))
          .join(" · "),
      ),
    );
    assert.equal(
      chord.preset,
      files
        .slice(4, 8)
        .map((f) => f.label)
        .join(" · "),
    );
  }
});
