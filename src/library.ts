import { deluge } from "./deluge.ts";
import { mpc } from "./mpc.ts";
import { digitakt } from "./digitakt.ts";
import { field } from "./field.ts";
import { xy } from "./xy.ts";
import { ko } from "./ko.ts";
import { chapters, manual } from "./course.ts";
import { pattern, startingChords, parts } from "./song.ts";
import { grid, type Setup } from "./session.ts";
const m8: Setup = {
  id: "m8",
  name: "Dirtywave M8",
  song: "Night Drive",
  genre: "Synthwave",
  key: "A minor",
  technique: "Build a tracker song from first phrase to render.",
  guide: manual,
  firmware: "",
  os: "",
  tempo: 100,
  swing: 0,
  progression: startingChords,
  arrangement: parts,
  layers: [],
  grid: pattern,
  chapters,
};
export const catalog = [m8, field, xy, ko, mpc, digitakt, deluge].map((c) => ({
  ...c,
  lessons: c.chapters.flatMap((chapter, group) =>
    chapter.lessons.map((lesson) => ({ ...lesson, group })),
  ),
}));
export type Course = (typeof catalog)[number];
export const prefix = (id: string) =>
  id === "m8" ? "m8-studio:" : "pocket-tracks:" + id + ":";
export function score(c: Course) {
  return {
    grid: c.grid,
    ...(c.leadBars ? { leadBars: c.leadBars } : {}),
    tempo: c.tempo,
    swing: c.swing,
    muted: [],
    chords: c.progression,
    arrangement: c.arrangement,
    style: c.id,
  };
}

// Before 2.1, opening a course wrote its starting score to storage, even
// when the player never opened Playground. Only upgrade an exact match.
export function isOriginalSketch(
  c: Course,
  pattern: number[][],
  chords: number[],
) {
  if (c.id !== "field" && c.id !== "ko") return false;
  const oldGrid =
    c.id === "ko"
      ? grid(
          [
            [1, 7, 10],
            [5, 13],
            [1, 3, 5, 7, 9, 11, 13, 15],
            [1, 7, 11],
            [3, 11],
            [4, 8, 12, 15],
          ],
          [69, 76, 72, 69],
        )
      : c.grid;
  const oldChords = c.id === "ko" ? [0, 0, 0, 0] : [2, 4, 0, 5];
  return (
    JSON.stringify([pattern, chords]) === JSON.stringify([oldGrid, oldChords])
  );
}
