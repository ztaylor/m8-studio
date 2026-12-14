import { hex, note, palette, type Pattern } from "./song.ts";
import type { Mix } from "./audio.ts";

// A separate four-bar scratchpad. It never mutates the Night Drive lesson score.
type Section = { chords: number[]; melody: Pattern };
export type Sketch = Section & {
  name: string;
  tempo: number;
  swing: number;
  answer?: Section;
};
export function copyAnswer({ chords, melody }: Section): Section {
  return { chords: chords.slice(), melody: melody.map((bar) => bar.slice()) };
}
export const emptySketch: Sketch = {
  name: "",
  tempo: 92,
  swing: 0,
  chords: [0, 5, 3, 4],
  melody: Array.from({ length: 4 }, () => Array<number>(16).fill(0)),
};
export const grooves = ["06 / 06", "07 / 05", "08 / 04"];
export function sketchMix(draft: Sketch, solo = false, answer = false): Mix {
  const { melody, chords } = answer && draft.answer ? draft.answer : draft;
  const line = (pitch: number, ...rows: number[]) =>
    Array.from({ length: 16 }, (_, i) => (rows.includes(i) ? pitch : 0));
  return {
    grid: [
      line(36, 0, 7, 10),
      line(60, 4, 12),
      line(72, 2, 5, 6, 9, 10, 14),
      line(45, 0, 7, 10),
      line(57, 0),
      melody[0],
    ],
    leadBars: melody,
    tempo: draft.tempo,
    swing: draft.swing,
    chords,
    muted: solo ? [0, 1, 2, 3, 4] : [],
  };
}
export function sketchBar(draft: Section, i: number) {
  const chord = palette[draft.chords[i]];
  return {
    chord,
    bass: note(45 + chord.offset),
    root: note(57 + chord.offset),
    intervals: chord.intervals.map((n) => hex(n)).join(" "),
    tsp: hex(chord.offset),
  };
}
export function sketchText(draft: Sketch) {
  const mix = sketchMix(draft);
  const events = (row: number[]) =>
    row.flatMap((v, i) => (v ? [hex(i, 1) + " " + note(v)] : [])).join("   ") ||
    "—";
  return [
    draft.name.trim() || "My M8 sketch",
    draft.tempo + " BPM · A natural minor · chromatic entry · 24 PPQN",
    "Groove rows 0 and 1   " + grooves[draft.swing] + "   then --",
    "Each bar lasts one phrase. Row numbers use hex. Unlisted rows are empty.",
    "Example backing in every bar",
    ...["Kick", "Snare", "Hat"].map(
      (name, i) => name + "   " + events(mix.grid[i]),
    ),
    "Bass on 0, 7 and A. Use either the written pitch or A-2 with Chain TSP. Keep drum TRANSP. off.",
    "Pad on 0. Use the written root with TSP 00 and the first three Hypersynth intervals. Set SHIFT to 00.",
    "Use short sounds or add OFF where needed. The browser only models attacks and approximate tails.",
    ...[draft, ...(draft.answer ? [draft.answer] : [])].flatMap(
      (section, part) => [
        "",
        part ? "Section B" : "Section A",
        ...section.chords.flatMap((_, i) => {
          const { chord, bass, root, intervals, tsp } = sketchBar(section, i);
          return [
            "",
            "Bar " +
              (i + 1) +
              " · " +
              chord.name +
              " · " +
              chord.tones.join(" "),
            "Bass   " +
              bass +
              (tsp === "00" ? "   TSP 00" : "   or   A-2 with TSP " + tsp),
            "Pad    " + root + "   " + intervals,
            "Lead   " + events(section.melody[i]),
          ];
        }),
      ],
    ),
  ].join("\n");
}
