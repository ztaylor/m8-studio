export const names = ["Kick", "Snare", "Hats", "Bass", "Chords", "Lead"];
export const colors = [
  "#c2a3ff",
  "#fb8ebe",
  "#ffb876",
  "#78e5cc",
  "#7dc5ff",
  "#eee57b",
];
export const notes = [
  "C-",
  "C#",
  "D-",
  "D#",
  "E-",
  "F-",
  "F#",
  "G-",
  "G#",
  "A-",
  "A#",
  "B-",
];
export const note = (n: number) => notes[n % 12] + (Math.floor(n / 12) - 1);
export const hex = (n: number, len = 2) =>
  (n & 255).toString(16).toUpperCase().padStart(len, "0");
export const roots = [0, -4, 3, -2];
export const progression = ["Am", "F", "C", "G"];
export const sections = ["Intro", "Pulse", "Hook", "Break", "Return", "Outro"];
export const parts = [
  [0, 4],
  [0, 1, 2, 3, 4],
  [0, 1, 2, 3, 4, 5],
  [3, 4],
  [0, 1, 2, 3, 4, 5],
  [2, 4],
];
export const form = parts.map((tracks) =>
  names.map((_, i) => (tracks.includes(i) ? hex(i) : "06")),
);
export const refNotes = [36, 60, 72, 45, 57, 69];
export const phrases = [
  [0, 4, 8, 12],
  [4, 12],
  [2, 6, 10, 14],
  [0, 2, 4, 6, 8, 10, 12, 14],
  [0],
  [0, 3, 6, 10, 12],
];
export type Pattern = number[][];
export const pattern: Pattern = phrases.map((rows, i) =>
  Array.from({ length: 16 }, (_, j) => {
    if (!rows.includes(j)) return 0;
    if (i === 5) return [69, 72, 76, 72, 69][rows.indexOf(j)];
    if (i === 3 && (j === 6 || j === 14)) return 57;
    return refNotes[i];
  }),
);
export const volumes = ["64", "54", "38", "54", "40", "50"];
export function pitch(track: number, value: number, bar: number) {
  return value + (track === 3 || track === 4 ? roots[bar % 4] : 0);
}
export const bpm = 100;
export const songLength = (parts.length * 4 * 4 * 60) / bpm;
export function eventAt(
  grid: Pattern,
  track: number,
  step: number,
  full: boolean,
) {
  const bar = Math.floor(step / 16);
  if (full && !parts[Math.floor(bar / 4) % parts.length].includes(track))
    return 0;
  const value = grid[track][step % 16];
  return value ? pitch(track, value, bar) : 0;
}
export const scale = [69, 71, 72, 74, 76, 77, 79, 81];
export const triads = [
  ["A", "C", "E"],
  ["F", "A", "C"],
  ["C", "E", "G"],
  ["G", "B", "D"],
];
export const letter = (n: number) => notes[n % 12].replace("-", "");
export const leadSteps = (pushed: boolean) =>
  pushed ? [0, 3, 6, 12] : [0, 4, 8, 12];
export function melodyGrid(melody: number[], pushed: boolean) {
  const lead = Array(16).fill(0);
  melody.forEach((n, i) => (lead[leadSteps(pushed)[i]] = n));
  return [...pattern.slice(0, 5), lead];
}

// Keep roots near A-2. A separate major phrase starts on F-3, four
// semitones below the minor phrase. Both should double the bass root.
const qualities = {
  minor: [0, 3, 7],
  major: [0, 4, 7],
  diminished: [0, 3, 6],
};
function chordInfo(name: string, offset: number, kind: keyof typeof qualities) {
  const intervals = qualities[kind];
  const padOffset = offset + (kind === "major" ? 4 : 0);
  return {
    name,
    offset,
    kind,
    intervals,
    tones: intervals.map((n) => letter(57 + offset + n)),
    ph: kind === "major" ? "05" : kind === "minor" ? "04" : "new",
    padOffset,
  };
}
export const palette = [
  chordInfo("Am", 0, "minor"),
  chordInfo("B°", 2, "diminished"),
  chordInfo("C", 3, "major"),
  chordInfo("Dm", 5, "minor"),
  chordInfo("Em", -5, "minor"),
  chordInfo("F", -4, "major"),
  chordInfo("G", -2, "major"),
];
export const startingChords = [0, 5, 2, 6];

// Keep common tones in the same octave for the OP-1 field pad exercise.
export function padVoicing(chord: (typeof palette)[number], style?: string) {
  // Sun Cut splits Am7 across the low A and the C–E–G piano sample.
  const intervals =
    style === "ko" && chord.name === "Am"
      ? [3, 7, 10]
      : style === "field" && chord.name === "Em"
        ? [7, 12, 15]
        : (style === "field" || style === "deluge") && chord.name === "F"
          ? [4, 7, 12]
          : style === "deluge" && chord.name === "G"
            ? [4, 7, 12]
            : chord.intervals;
  return {
    intervals,
    tones: intervals.map((v) => letter(57 + chord.offset + v)),
  };
}
