import { field } from "./field.ts";
import { xy } from "./xy.ts";
import { ko } from "./ko.ts";
import { chapters, manual } from "./course.ts";
import { pattern, startingChords, parts } from "./song.ts";
import type { Setup } from "./session.ts";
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
export const catalog = [m8, field, xy, ko].map((c) => ({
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
    tempo: c.tempo,
    swing: c.swing,
    muted: [],
    chords: c.progression,
    arrangement: c.arrangement,
    style: c.id,
  };
}
