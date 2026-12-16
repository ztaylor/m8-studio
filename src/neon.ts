import { grid } from "./session.ts";
import { note, palette, padVoicing, refNotes } from "./song.ts";

export const factoryLibrary =
  "https://delugecommunity.com/guidebook/appendix/b-factory-library/";
// Names match the OLED factory filenames. The numbered card has the same XML.
export const neonPresets = [
  {
    part: "Kit",
    step: "Find the three drum rows",
    tracks: [0, 1, 2],
    bank: "Kit",
    preset: "003 TR-909",
    listen:
      "Try a short kick, a snare that cuts through it on beats 2 and 4, and a closed hat that stops before the next kick.",
  },
  {
    part: "Bass",
    step: "Add a low voice",
    tracks: [3],
    bank: "Synth",
    preset: "003 Synthwave Bass",
    listen:
      "Tap the same A twice, then drop to F. Listen for two distinct attacks and a clear change of pitch. Avoid automatic chords or rhythms.",
  },
  {
    part: "Pad",
    step: "Pick a soft edge",
    tracks: [4],
    bank: "Synth",
    preset: "136 Synthwave Pad",
    listen:
      "Hold A and C while moving E up to F. Listen for all three voices to sustain and the top note to change cleanly.",
  },
  {
    part: "Hook",
    step: "Find a clear lead",
    tracks: [5],
    bank: "Synth",
    preset: "021 80s TV Lead",
    listen:
      "Try A C E C B with the pad playing. Pick a bright, quick attack that lets you sing back all five notes, even at low volume.",
  },
];

// Community 1.3 displays MIDI 60 as C3. The factory bass has master
// transpose -12 and oscillator 1 transpose -12. Keep preview MIDI unchanged.
export const delugeNote = (midi: number) => note(midi - 12).replace("-", "");
export const neonRowName = (part: string, pitch: number) =>
  delugeNote(pitch + (part === "bass" ? 24 : 0));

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
