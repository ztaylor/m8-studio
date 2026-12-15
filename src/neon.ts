import { grid } from "./session.ts";
import { palette, padVoicing, refNotes } from "./song.ts";

export const neonDrums = [
  [1, 5, 9, 13],
  [5, 13],
  [3, 7, 11, 15],
];
export const neonBass = [1, 4, 7, 9, 12, 15];
export const neonHook = [1, 4, 7, 11, 14];
export const neonMelody = [
  [69, 72, 76, 72, 71],
  [69, 72, 77, 76, 72],
  [67, 72, 76, 74, 72],
  [67, 71, 74, 72, 71],
];
export const neonBars = neonMelody.map((notes) =>
  grid([...neonDrums, neonBass, [1], neonHook], notes),
);
export const neonProgression = [0, 5, 2, 6];
export const neonArrangement = [
  [4],
  [0, 1, 2, 3, 4],
  [0, 1, 2, 3, 4, 5],
  [3, 4],
  [0, 1, 2, 3, 4, 5],
  [4],
];
export const neonTempo = 108;
export function neonRoll(part: string, bar: number) {
  const chord = palette[neonProgression[bar]];
  const drums = part === "beat",
    pad = part === "chords",
    bass = part === "bass";
  const pitches = drums
    ? [36, 60, 72]
    : bass
      ? [41, 43, 45, 47, 48, 50, 52, 53]
      : pad
        ? [57, 59, 60, 62, 64, 65, 67, 69]
        : [67, 69, 71, 72, 74, 76, 77, 79];
  const stack = padVoicing(chord, "deluge").intervals.map(
    (i) => refNotes[4] + chord.offset + i,
  );
  return pitches
    .map((pitch, r) => {
      const track = drums ? r : bass ? 3 : pad ? 4 : 5;
      const cells = neonBars[bar][track].map((n, i) => {
        if (pad) return stack.includes(pitch) && i < 12 ? (i === 0 ? 2 : 1) : 0;
        return n && n + (bass ? chord.offset : 0) === pitch ? 2 : 0;
      });
      return { track, pitch, cells };
    })
    .reverse();
}
