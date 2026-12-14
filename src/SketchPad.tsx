import { useState } from "react";
import { Download, Play, Square } from "lucide-react";
import type { Player } from "./audio";
import { hex, note, letter, palette, scale } from "./song";
import {
  grooves,
  sketchBar,
  sketchMix,
  sketchText,
  copyAnswer,
  emptySketch,
  type Sketch,
} from "./sketch";
export function useSketchCursor() {
  const [bar, choose] = useState(0),
    [row, select] = useState(0),
    [solo, isolate] = useState(false),
    [answer, switchTo] = useState(false);
  return { bar, choose, row, select, solo, isolate, answer, switchTo };
}
export type DraftProps = {
  draft: Sketch;
  cursor: ReturnType<typeof useSketchCursor>;
  saveDraft: (value: Sketch) => void;
  player: Player;
};
export function SketchPad({ draft, saveDraft, player, cursor }: DraftProps) {
  const { bar, choose, row, select, solo, isolate, answer, switchTo } = cursor;
  const section = answer && draft.answer ? draft.answer : draft;
  function changeSection(b: boolean) {
    if (b && !draft.answer) saveDraft({ ...draft, answer: copyAnswer(draft) });
    if (playing) player.mix.current = sketchMix(draft, solo, b);
    switchTo(b);
  }
  function reset() {
    if (
      !window.confirm(
        "Clear both sections and start a fresh sketch? Download the row sheet first to keep a text copy.",
      )
    )
      return;
    player.stop();
    switchTo(false);
    isolate(false);
    choose(0);
    select(0);
    saveDraft(emptySketch);
  }
  const playing = player.mode === "draft";
  const current = Math.floor(player.step / 16) % 4;
  const { chord, bass, root, intervals, tsp } = sketchBar(section, bar);
  const pitch = section.melody[bar][row];
  const role = chord.tones.indexOf(letter(pitch));
  function update(change: Partial<Sketch>) {
    const next =
      answer && draft.answer && (change.melody || change.chords)
        ? { ...draft, answer: { ...draft.answer, ...change } }
        : { ...draft, ...change };
    if (playing) player.mix.current = sketchMix(next, solo, answer);
    saveDraft(next);
  }
  function put(p: number) {
    const melody = section.melody.map((line, i) =>
      i === bar ? line.map((v, j) => (j === row ? p : v)) : line,
    );
    update({ melody });
    if (!playing && p) {
      const grid = sketchMix(draft).grid.map(() => Array(16).fill(0));
      grid[5][0] = p;
      player.play("ear", { grid, tempo: draft.tempo, muted: [], swing: 0 });
    }
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob([sketchText(draft)], { type: "text/plain;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = (draft.name.trim() || "M8 sketch") + ".txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <div className="sketch">
      <div className="sketch-title">
        <input
          aria-label="Sketch title"
          placeholder="Name your sketch"
          maxLength={40}
          value={draft.name}
          onChange={(e) => update({ name: e.target.value })}
        />
        <button
          onClick={download}
          title="Download the notes, rows and settings as text"
        >
          <Download size={15} /> Row sheet
        </button>
      </div>
      <div className="sketch-settings">
        <label>
          {draft.tempo} BPM
          <input
            aria-label="Sketch tempo"
            type="range"
            min="60"
            max="160"
            value={draft.tempo}
            onChange={(e) => update({ tempo: +e.target.value })}
          />
        </label>
        <label>
          Groove · ticks per row
          <select
            aria-label="Sketch groove"
            value={draft.swing}
            onChange={(e) => update({ swing: +e.target.value })}
          >
            {grooves.map((g, i) => (
              <option key={g} value={i}>
                {g}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="tick-ruler" aria-label="Time per step">
        {[0, 1, 2, 3].map((n) => (
          <span style={{ flex: 6 + (n % 2 ? -1 : 1) * draft.swing }} key={n}>
            {6 + (n % 2 ? -1 : 1) * draft.swing}
          </span>
        ))}
      </div>
      <p>
        {draft.swing
          ? "Odd rows start later. Four rows still take 24 ticks."
          : "Four equal rows make one beat. Try 07 / 05 and listen to row 7."}
      </p>
      <div className="sketch-sections">
        <button aria-pressed={!answer} onClick={() => changeSection(false)}>
          Section A
        </button>
        <button aria-pressed={answer} onClick={() => changeSection(true)}>
          {draft.answer ? "Section B" : "Copy A to B"}
        </button>
        <button onClick={reset}>New sketch</button>
      </div>
      <div className="sketch-bars">
        {section.chords.map((v, i) => (
          <button
            key={i}
            className={playing && current === i ? "now" : ""}
            aria-pressed={bar === i}
            onClick={() => choose(i)}
          >
            Bar {i + 1}
            <strong>{palette[v].name}</strong>
          </button>
        ))}
      </div>
      <div className="sketch-chord">
        <span>Chord {bar + 1}</span>
        <select
          aria-label="Sketch chord"
          value={section.chords[bar]}
          onChange={(e) =>
            update({
              chords: section.chords.map((n, i) =>
                bar === i ? +e.target.value : n,
              ),
            })
          }
        >
          {palette.map((ch, i) => (
            <option key={i} value={i}>
              {ch.name} · {ch.tones.join(" ")}
            </option>
          ))}
        </select>
        <button
          onClick={() =>
            player.play("ear", sketchMix(draft, solo, answer), bar * 16)
          }
        >
          <Play size={12} fill="currentColor" />
          Hear bar
        </button>
      </div>
      <p>
        Bass <b>{bass}</b>
        {tsp === "00" ? " with" : " or A-2 with"} TSP <b>{tsp}</b>.<br />
        Pad <b>{root}</b> · Hypersynth <b>{intervals}</b> · SHIFT 00.
      </p>
      <strong>Pick a row, then a pitch</strong>
      <div className="draft-rows">
        {section.melody[bar].map((p, i) => (
          <button
            key={i}
            aria-label={"Draft row " + hex(i, 1)}
            aria-description={p ? note(p) : "Empty"}
            aria-pressed={row === i}
            className={
              playing && current === bar && player.step % 16 === i ? "now" : ""
            }
            onClick={() => select(i)}
          >
            <small>{hex(i, 1)}</small>
            {p ? note(p) : "···"}
          </button>
        ))}
      </div>
      <div className="draft-notes">
        {scale.map((n) => (
          <button
            key={n}
            aria-label={"Insert " + note(n)}
            aria-description={
              chord.tones.includes(letter(n)) ? "Chord tone" : "Passing tone"
            }
            className={chord.tones.includes(letter(n)) ? "tone" : ""}
            aria-pressed={pitch === n}
            onClick={() => put(n)}
          >
            {letter(n)}
            {n === 81 ? "↑" : ""}
          </button>
        ))}
      </div>
      <p>
        {pitch ? (
          <>
            <b>{note(pitch)}</b>
            {role < 0
              ? " sits outside " +
                chord.name +
                ". Try resolving to a mint note."
              : " is the " +
                ["root", "third", "fifth"][role] +
                " of " +
                chord.name +
                ". Compare it over the next chord."}
          </>
        ) : (
          "Try A on 0, C on 3 and E on 7. Mint pitches belong to this chord. Dots leave a row empty."
        )}
      </p>
      <div className="draft-actions">
        <button disabled={!pitch} onClick={() => put(0)}>
          Clear row
        </button>
        <button
          aria-pressed={solo}
          onClick={() => {
            if (playing) player.mix.current = sketchMix(draft, !solo, answer);
            isolate(!solo);
          }}
        >
          Solo lead
        </button>
        <button
          className="primary"
          onClick={() => player.play("draft", sketchMix(draft, solo, answer))}
        >
          {playing ? (
            <>
              <Square size={12} fill="currentColor" />
              Stop
            </>
          ) : (
            <>
              <Play size={12} fill="currentColor" />
              Loop 4 bars
            </>
          )}
        </button>
      </div>
    </div>
  );
}
