import type { Lesson } from "./course.ts";
import { refNotes } from "./song.ts";
export const fieldManual =
  "https://assets.teenage.engineering/_img/69f248938d433104c4dd1846_original.pdf#page=";
export type Instrument =
  "m8" | "field" | "xy" | "ko" | "mpc" | "digitakt" | "deluge";
export type Setup = {
  id: Instrument;
  name: string;
  song: string;
  genre: string;
  key: string;
  technique: string;
  guide: string;
  os: string;
  firmware: string;
  tempo: number;
  swing: number;
  progression: number[];
  arrangement: number[][];
  layers: [string, number[]][];
  chapters: { title: string; lessons: Lesson[] }[];
  grid: number[][];
  leadBars?: number[][];
};
export function grid(rows: number[][], lead: number[]) {
  return rows.map((row, i) =>
    Array.from({ length: 16 }, (_, s) => {
      const index = row.indexOf(s + 1);
      return index < 0 ? 0 : i === 5 ? lead[index] : refNotes[i];
    }),
  );
}
type Action = [
  title: string,
  keys: string,
  cue: string,
  body: string,
  tip: string,
  diagram?: string,
];
export function lesson(
  title: string,
  goal: string,
  link: string,
  focus: string,
  ...steps: Action[]
): Lesson {
  return {
    title,
    goal,
    link,
    minutes: steps.length * 2,
    pages: [],
    steps: steps.map(([title, keys, cue, body, tip, diagram]) => ({
      title,
      keys,
      cue,
      body,
      tip,
      focus: diagram || focus,
      view: "Map",
    })),
  };
}
export const chapter = (title: string, ...lessons: Lesson[]) => ({
  title,
  lessons,
});
export const all = [0, 1, 2, 3, 4, 5];
