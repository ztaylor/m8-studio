import { test } from "node:test";
import assert from "node:assert/strict";
import { bankInfo, bankPads, hasBank, monoWav } from "../src/banks.ts";
import { catalog } from "../src/library.ts";

test("mono WAV is little-endian RIFF PCM with signed 16-bit samples and no extra chunks", () => {
  const data = Buffer.from(
    monoWav(new Float32Array([-2, -0.5, 0, 0.5, 1, 2]), 44100),
  );
  assert.equal(data.length, 56);
  assert.equal(data.toString("ascii", 0, 4), "RIFF");
  assert.equal(data.readUInt32LE(4), 48);
  assert.equal(data.toString("ascii", 8, 16), "WAVEfmt ");
  assert.equal(data.readUInt32LE(16), 16);
  assert.equal(data.readUInt16LE(20), 1);
  assert.equal(data.readUInt16LE(22), 1);
  assert.equal(data.readUInt32LE(24), 44100);
  assert.equal(data.readUInt32LE(28), 88200);
  assert.equal(data.readUInt16LE(32), 2);
  assert.equal(data.readUInt16LE(34), 16);
  assert.equal(data.toString("ascii", 36, 40), "data");
  assert.equal(data.readUInt32LE(40), 12);
  assert.deepEqual(
    Array.from({ length: 6 }, (_, i) => data.readInt16LE(44 + i * 2)),
    [-32768, -16384, 0, 16384, 32767, 32767],
  );
});

test("file names and pitches match the assignments in the three guided songs", () => {
  const maps = {
    mpc: [
      44100,
      "A01:VLKICK A02:VLSNR A03:VLHAT A04:VLBASS A05:VLAM A06:VLF A07:VLDM A08:VLEM A09:VLLEAD",
    ],
    digitakt: [
      48000,
      "T1:GLKICK T2:GLSNR T3:GLHAT T4:GLBASS T5:GLAM T5:GLEM T5:GLF T5:GLDM T6:GLBELL",
    ],
    ko: [
      46875,
      "A1:SCKICK A2:SCSNR A3:SCHAT B1:SCBASS C1:SCKEYS C2:SCSTAB C9:SCCHOP D1:SCCUT D2:SCTHAT D3:SCBEAT D4:SCUP",
    ],
  };
  const banks = catalog.filter(hasBank);
  assert.equal(banks.length, 3);
  for (const c of banks) {
    const pads = bankPads(c);
    const [rate, targets] = maps[c.id];
    assert.equal(bankInfo[c.id].rate, rate);
    assert.deepEqual(
      pads.map((p) => p.target + ":" + p.file),
      targets.split(" ").map((t) => t + ".WAV"),
    );
    for (const p of pads) assert.match(p.file, /^[A-Z0-9]{1,8}\.WAV$/);
    assert.equal(pads[3].voice.note, 45);
    const chordNotes = pads
      .filter((p) => p.voice?.track === 4)
      .map(({ voice }) => voice.intervals.map((i) => voice.note + i));
    if (c.id === "ko") {
      assert.deepEqual(chordNotes, [[57], [60, 64, 67]]);
      assert.deepEqual(
        pads.slice(-4).map((p) => p.voice.note),
        [69, 72, 76, 69],
      );
      for (const p of pads.slice(-4))
        assert.equal(p.voice.seconds, 30 / c.tempo);
    } else {
      const am = [57, 60, 64],
        dm = [62, 65, 69],
        f = [53, 57, 60],
        em = [52, 55, 59];
      assert.deepEqual(
        chordNotes,
        c.id === "mpc" ? [am, f, dm, em] : [am, em, f, dm],
      );
      assert.equal(pads[8].voice.note, 69);
    }
  }
});
