import { manuals } from "./samplers.ts";
import { zipSync } from "fflate";
import { palette, padVoicing, refNotes } from "./song.ts";
import type { Course } from "./library.ts";

export const bankInfo = {
  mpc: {
    rate: 44100,
    archive: "Velvet-Line-MPC2000.zip",
    transfer: [
      "Unzip and copy only the WAVs to a separate MPC-readable disk, such as a DOS-formatted floppy. Keep your OS disk safe.",
      "After booting, turn off 16 Levels and select bank A. Press SHIFT + 3 for Disk. In LOAD choose the device, show all files and select VLKICK.WAV.",
      "DO IT (F6) loads the sound. Preview with F3, tap A01 in Assign to note, then KEEP (F5). Repeat for A02–A09. On a separate work disk save All Program & Sounds. Choose WITH SOUND.",
    ],
    links: [["MPC2000 manual · p. 149", manuals.mpc + "#page=161"]],
    line: "Send one channel to RECORD IN L. Choose ANALOG and MONO L.",
  },
  digitakt: {
    rate: 48000,
    archive: "Glass-Signal-Digitakt-I.zip",
    transfer: [
      "Unzip, connect over USB and select Digitakt’s MIDI ports in Elektron Transfer. In Explore drag the WAVs from My Computer into a new folder under Samples.",
      "On Digitakt open Settings → Samples. Mark the files with YES. Press RIGHT → LOAD TO PROJ and confirm. Note their sample slots.",
      "Select each track with TRK + its number. On SRC choose SAMP with D and press YES. Start T5 on GLAM. Later in the pattern lesson, lock GLEM, GLF and GLDM on steps 3 and 12 of pages 2, 3 and 4 respectively.",
    ],
    links: [
      [
        "Elektron Transfer",
        "https://www.elektron.se/support-downloads/transfer",
      ],
      ["Digitakt manual · p. 66", manuals.digitakt + "#page=66"],
    ],
    line: "Send one channel to INPUT L and select IN L in Sampling.",
  },
  ko: {
    rate: 46875,
    archive: "Sun-Cut-KO-II.zip",
    transfer: [
      "Unzip, connect the EP-133 by USB-C and open EP Sample Tool. Back up your work, load the WAVs into free sound slots and note their numbers.",
      "In SOUND select a group and pad. Hold SOUND and type the imported slot number. A1 means group A, pad 1. Use C1 for a single piano note or C2 for the whole C–E–G stab.",
      "For chopping, put the synthesized hook SCCHOP on C9. Use an empty group D because chopping replaces its pads. With KEYS off, tap C9, press SHIFT + SAMPLE, hold D and select EQU with − / +. Release D and set four slices.",
      "To skip chopping, assign the separate Cut, That, Beat and Up files to D1–D4 instead.",
    ],
    links: [
      ["EP Sample Tool", "https://teenage.engineering/apps/ep-sample-tool"],
      [
        "EP-133 guide · 10.2",
        "https://teenage.engineering/guides/ep-133/functions",
      ],
    ],
    line: "Send audio to the line input. Choose mono line in or L.IN in SAMPLE.",
  },
};
export type BankId = keyof typeof bankInfo;
export type BankCourse = Course & { id: BankId };
export function hasBank(c: Course): c is BankCourse {
  return c.id in bankInfo;
}

export type Voice = {
  track: number;
  note: number;
  seconds: number;
  intervals?: number[];
  step?: number;
};
export type Pad = {
  target: string;
  label: string;
  file: string;
  voice: Voice | null;
};
export function bankPads(c: BankCourse): Pad[] {
  const ko = c.id === "ko",
    mpc = c.id === "mpc";
  const prefix = ko ? "SC" : mpc ? "VL" : "GL";
  const target = (n: number) => (mpc ? "A0" + n : "T" + n);
  const pad = (
    target: string,
    label: string,
    name: string,
    track: number,
    seconds: number,
    extra?: Partial<Voice>,
  ): Pad => ({
    target,
    label,
    file: prefix + name + ".WAV",
    voice: { track, seconds, note: refNotes[track], ...extra },
  });
  const rhythm = [
    pad(ko ? "A1" : target(1), "Kick", "KICK", 0, ko || mpc ? 0.39 : 0.57),
    pad(ko ? "A2" : target(2), "Snare", "SNR", 1, 0.32),
    pad(ko ? "A3" : target(3), "Hat", "HAT", 2, ko || mpc ? 0.14 : 0.22),
    pad(
      ko ? "B1" : target(4),
      "A2 Bass",
      "BASS",
      3,
      ko ? 0.48 : mpc ? 0.55 : 0.32,
    ),
  ];
  if (ko) {
    // C9 is built from the four actual cut buffers, so the files can
    // also be used on their own or split at exact quarter boundaries.
    return [
      ...rhythm,
      pad("C1", "A3 Keys", "KEYS", 4, 0.38, { intervals: [0] }),
      pad("C2", "C–E–G", "STAB", 4, 0.38, {
        intervals: padVoicing(palette[0], c.id).intervals,
      }),
      { target: "C9", label: "Chop source", file: "SCCHOP.WAV", voice: null },
      ...["Cut", "That", "Beat", "Up"].map((word, i) => {
        const step = [3, 11, 13, 14][i];
        return pad("D" + (i + 1), word, word.toUpperCase(), 5, 30 / c.tempo, {
          step,
          note: c.grid[5][step],
        });
      }),
    ];
  }
  return [
    ...rhythm,
    ...c.progression.map((index, i) => {
      const chord = palette[index];
      return pad(
        mpc ? target(i + 5) : "T5",
        chord.name,
        chord.name.toUpperCase(),
        4,
        mpc ? 0.81 : 0.35,
        {
          note: refNotes[4] + chord.offset,
          intervals: padVoicing(chord, c.id).intervals,
        },
      );
    }),
    pad(mpc ? "A09" : "T6", "A4 Lead", mpc ? "LEAD" : "BELL", 5, 0.44),
  ];
}

// The original MPC reads plain RIFF PCM. Keep the header at 44 bytes
// with no extra metadata, floating point samples or extended fmt chunk.
export function monoWav(samples: Float32Array, rate: number) {
  const out = new Uint8Array(44 + 2 * samples.length);
  const view = new DataView(out.buffer);
  const label = (offset: number, value: string) =>
    out.set(new TextEncoder().encode(value), offset);
  label(0, "RIFF");
  view.setUint32(4, out.byteLength - 8, true);
  label(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, 2 * rate, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  label(36, "data");
  view.setUint32(40, 2 * samples.length, true);
  samples.forEach((value, i) =>
    view.setInt16(
      44 + 2 * i,
      Math.max(-32768, Math.min(32767, Math.round(value * 32768))),
      true,
    ),
  );
  return out;
}

export function packBank(
  c: BankCourse,
  files: Array<Pad & { wav: Uint8Array }>,
) {
  const info = bankInfo[c.id];
  const map = [
    "Pocket Tracks / " + c.song + " / " + c.name,
    c.tempo + " BPM / A minor / " + info.rate + " Hz / 16-bit mono PCM",
    "",
    ...files.map((p) => p.target.padEnd(5) + p.file.padEnd(15) + p.label),
    "",
    ...info.transfer.map((line, i) => i + 1 + ". " + line),
    "",
    ...info.links.map(([, url]) => url),
    "https://ztaylor.github.io/pocket-tracks/#" + c.id,
    "",
  ].join("\r\n");
  return zipSync(
    {
      ...Object.fromEntries(files.map((p) => [p.file, p.wav])),
      "MAP.TXT": new TextEncoder().encode(map),
    },
    { level: 1, mtime: new Date(2026, 11, 15) },
  );
}
