import { useState } from "react";
import { neonRoll, neonProgression, neonTempo } from "./neon";
import { palette, note, names, colors, refNotes } from "./song";
import type { Player } from "./audio";

export function DelugeRoll({
  part,
  bar,
  selectBar,
  position,
  player,
}: {
  part: string;
  bar: number;
  selectBar: (b: number) => void;
  position: number;
  player: Player;
}) {
  const rows = neonRoll(part, bar);
  const [readout, read] = useState("");
  const drums = part === "beat";
  const label = (row: (typeof rows)[number]) =>
    drums ? names[row.track] : note(row.pitch).replace("-", "");
  function hear(row: (typeof rows)[number], step: number) {
    const grid = refNotes.map(() => Array(16).fill(0));
    // A single pressed pitch is auditioned separately, including inside a stack.
    grid[row.track === 4 ? 5 : row.track][0] = row.pitch;
    player.play("ear", {
      grid,
      muted: [],
      swing: 0,
      style: "deluge",
      tempo: neonTempo,
    });
    read(label(row) + " · " + (step < 0 ? "Audition" : "Column " + (step + 1)));
  }
  return (
    <div className="neon-roll">
      {!drums && (
        <div className="score-bars">
          {neonProgression.map((v, i) => (
            <button
              key={i}
              aria-pressed={i === bar}
              onClick={() => {
                read("");
                selectBar(i);
              }}
            >
              <small>Bar {i + 1}</small>
              {palette[v].name}
            </button>
          ))}
        </div>
      )}
      <div className="deluge-notes">
        <b>1/16</b>
        {Array.from({ length: 16 }, (_, i) => (
          <small key={i} className={position === i ? "current" : ""}>
            {i + 1}
          </small>
        ))}
        {rows.map((r) => (
          <div
            key={r.pitch}
            style={{
              color: drums
                ? colors[r.track]
                : ["#6bf1d1", "#94c4ff", "#f9b8fc", "#ffe295"][r.pitch % 4],
            }}
          >
            <button
              aria-label={"Audition " + label(r)}
              onClick={() => hear(r, -1)}
            >
              {label(r)}
            </button>
            {r.cells.map((v, i) =>
              v === 2 ? (
                <button
                  key={i}
                  aria-label={label(r) + " column " + (i + 1)}
                  className={position === i ? "current" : ""}
                  onClick={() => hear(r, i)}
                />
              ) : (
                <i
                  key={i}
                  className={
                    (v ? "tail " : "") + (position === i ? "current" : "")
                  }
                />
              ),
            )}
          </div>
        ))}
      </div>
      <p aria-live="polite">
        {position >= 0
          ? "Column " + (position + 1)
          : readout || "Tap a note or row name to hear it"}
      </p>
      <p>
        {drums
          ? "One kit clip · Find these sounds by ear"
          : part === "chords"
            ? "Bright starts · dim tails · hold through 12"
            : part === "bass"
              ? "One low root per bar · Six short hits"
              : "A minor · Read pitches from the bottom up"}
      </p>
    </div>
  );
}
