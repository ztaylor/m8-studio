import { palette } from "./song.ts";
import type { Lesson } from "./course.ts";
import { cueLabel } from "./hardware.ts";

export const manuals = {
  mpc: "https://www.synthxl.com/wp-content/uploads/2018/04/Akai-MPC-2000-Owner-MAnual.pdf",
  digitakt:
    "https://www.elektron.se/media/2026/10/Digitakt-User-Manual_ENG_OS1.54_260930.pdf",
};
export const addenda =
  "https://www.mpc-tutor.com/akai-mpc-resources-downloads/";
export type Sampler = keyof typeof manuals;
type Action = [
  title: string,
  cue: string,
  body: string,
  tip: string,
  page?: number,
];
export const workshop =
  (id: Sampler) =>
  (
    title: string,
    goal: string,
    focus: string,
    page: number,
    ...actions: Action[]
  ): Lesson => {
    const link = (p: number) =>
      p === 0
        ? addenda
        : manuals[id] + "#page=" + (p + (id === "mpc" ? 12 : 0));
    return {
      title,
      goal,
      minutes: actions.length * 2,
      pages: [],
      link: link(page),
      steps: actions.map(([name, cue, body, tip, p = page]) => ({
        title: name,
        cue,
        keys: cue
          .split("|")
          .map((g) => cueLabel(id, g))
          .join(" → "),
        body,
        tip,
        focus,
        source: link(p),
        view: "Map",
      })),
    };
  };

// Both panels number pads left to right. The MPC climbs from the bottom,
// and the folded Digitakt keyboard repeats the octave at T16 and T1.
export function scalePads(id: Sampler) {
  return Array.from({ length: 16 }, (_, i) => {
    if (id === "digitakt")
      return { label: String(i + 1), degree: i < 8 ? i + 7 : i - 8 };
    const pitch = 12 - 4 * Math.floor(i / 4) + (i % 4);
    const degree = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15].indexOf(pitch);
    return { label: String(pitch + 1), degree };
  });
}

export function stepPosition(
  id: Sampler,
  bar: number,
  step: number,
  pattern: number[][],
  progression: number[],
  focus: string,
) {
  const mpc = id === "mpc";
  const cursor = mpc
    ? "Straight · 00" +
      (bar + 1) +
      ".0" +
      (Math.floor(step / 4) + 1) +
      "." +
      String((step % 4) * 24).padStart(2, "0")
    : "Page " + (bar + 1) + " · step " + (bar * 16 + step + 1);
  const offset = palette[progression[bar]].offset;
  const pad = (n: number) => "A" + String(n).padStart(2, "0");
  const pitch = (n: number, base: number) =>
    mpc ? "16 LVL pad " + (base + n) : "NOTE " + (n > 0 ? "+" : "") + n;
  const value =
    focus === "bass"
      ? pitch(offset, 6)
      : focus === "stabs"
        ? (mpc ? pad(5 + bar) + " · " : "SAMP · ") +
          palette[progression[bar]].name
        : focus === "lead"
          ? pattern[5][step]
            ? pitch(pattern[5][step] - 69, 1)
            : "Rest"
          : pattern
              .slice(0, 3)
              .flatMap((track, i) =>
                track[step] ? [mpc ? pad(i + 1) : "T" + (i + 1)] : [],
              )
              .join(" + ") || "Rest";
  return cursor + " · " + value;
}
