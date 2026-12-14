import { useState } from "react";
import { Ear, Play, Square } from "lucide-react";
import { type Player, original } from "./audio";
import {
  hex,
  leadSteps,
  letter,
  melodyGrid,
  note,
  progression,
  scale,
  triads,
} from "./song";
const messages = [
  "The root echoes the bass. Land here to make the chord feel settled.",
  "The third gives the chord its major or minor quality. Notice its color.",
  "The fifth reinforces the root. Try it above a busy bass line.",
];
export function Harmony({
  player,
  focus = "",
}: {
  player: Player;
  focus?: string;
}) {
  const [chord, selectChord] = useState(focus === "answer" ? 3 : 0);
  const [index, select] = useState(focus === "shared" ? 1 : 3);
  const [melody, setMelody] = useState(
    focus === "answer" ? [69, 72, 76, 69] : [69, 72, 71, 69],
  );
  const [pushed, push] = useState(false);
  const [band, addBand] = useState(focus === "rhythm");
  const [run, changeRun] = useState(false);
  const playing = player.mode === "ear";
  const bar = playing ? Math.floor(player.step / 16) % 4 : chord;
  const chosen = melody[index],
    name = letter(chosen);
  const tones = triads[bar];
  const role = tones.indexOf(name);
  const nearest = scale
    .filter((n) => tones.includes(letter(n)))
    .sort((a, b) => Math.abs(chosen - a) - Math.abs(chosen - b))[0];
  function hear(
    all: boolean,
    c = chord,
    notes = melody,
    rhythm = pushed,
    groove = band,
  ) {
    changeRun(all);
    player.play(
      "ear",
      {
        ...original,
        grid: melodyGrid(notes, rhythm),
        muted: groove ? [] : [0, 1, 2, 3],
        allChords: all,
      },
      all ? 0 : c * 16,
    );
  }
  return (
    <section className="harmony">
      <div className="eyebrow">
        <Ear size={18} />
        Try it by ear
      </div>
      <p>
        Choose a chord. Tap a row, then a note to hear your edit against that
        chord.
      </p>
      <div className="chords">
        {progression.map((v, i) => (
          <button
            key={v}
            aria-pressed={bar === i}
            onClick={() => {
              selectChord(i);
              hear(false, i);
            }}
          >
            {v}
            <span>{triads[i].join(" ")}</span>
          </button>
        ))}
      </div>
      <div className="melody">
        {melody.map((m, i) => (
          <button
            key={i}
            aria-label={"Edit note " + (i + 1)}
            aria-pressed={index === i}
            onClick={() => select(i)}
            className={
              playing && player.step % 16 === leadSteps(pushed)[i]
                ? "sounding"
                : ""
            }
          >
            <small>{hex(leadSteps(pushed)[i], 1)}</small>
            {note(m)}
          </button>
        ))}
      </div>
      <div className="scale-keys">
        {scale.map((n, i) => (
          <button
            key={i}
            className={tones.includes(letter(n)) ? "tone" : ""}
            aria-label={note(n)}
            aria-pressed={chosen === n}
            onClick={() => {
              const changed = melody.map((v, j) => (j === index ? n : v));
              setMelody(changed);
              hear(false, chord, changed);
            }}
          >
            {letter(n)}
            {i === 7 ? "↑" : ""}
          </button>
        ))}
      </div>
      <div className="role">
        <b>
          {name} over {progression[bar]}
        </b>{" "}
        ·{" "}
        {role >= 0
          ? messages[role]
          : "In A minor, outside this chord. Leave it hanging or move to " +
            note(nearest) +
            " for a landing."}
      </div>
      <div className="ear-options">
        <label>
          <input
            type="checkbox"
            checked={pushed}
            onChange={() => {
              push(!pushed);
              hear(false, chord, melody, !pushed);
            }}
          />
          Early notes
        </label>
        <label>
          <input
            type="checkbox"
            checked={band}
            onChange={() => {
              addBand(!band);
              hear(false, chord, melody, pushed, !band);
            }}
          />
          Drums & bass
        </label>
      </div>
      <div className="hear-actions">
        <button
          className="primary"
          onClick={() => (playing && !run ? player.stop() : hear(false))}
        >
          {playing && !run ? (
            <>
              <Square size={12} fill="currentColor" />
              Stop
            </>
          ) : (
            <>
              <Play size={13} fill="currentColor" />
              One bar
            </>
          )}
        </button>
        <button
          className="secondary"
          onClick={() => (playing && run ? player.stop() : hear(true))}
        >
          {playing && run ? "Stop" : "All chords"}
        </button>
      </div>
    </section>
  );
}
