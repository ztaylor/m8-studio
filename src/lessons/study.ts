import type { Lesson } from "../course.ts";
import { cueLabel, type DeviceId } from "../hardware.ts";

type Drill<P> = [
  title: string,
  cue: string,
  instruction: string,
  listen: string,
  source?: P,
];
export const study =
  <P extends string | number>(id: DeviceId, base: string) =>
  (
    page: P,
    focus: string,
    title: string,
    goal: string,
    ...drills: Drill<P>[]
  ): Lesson => ({
    title,
    goal,
    minutes: drills.length * 3,
    pages: [],
    link: base + page,
    steps: drills.map(([title, cue, body, tip, other]) => ({
      title,
      body,
      tip,
      focus,
      cue,
      source: base + (other ?? page),
      view: "Map",
      keys: cue
        .split("|")
        .map((group) => cueLabel(id, group))
        .join(" → "),
    })),
  });
