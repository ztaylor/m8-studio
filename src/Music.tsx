import { createContext, useContext, useState, type ReactNode } from "react";
import { hex, palette, scale, refNotes, leadSteps } from "./song";
import type { Instrument } from "./session";
import type { Player } from "./audio";
import { scalePads } from "./samplers";
import { pads } from "./hardware";

const padDegrees = [6, 7, 8, 3, 4, 5, 0, 1, 2, -3, -2, -1];
const degree = (n: number) => scale[(n + 7) % 7] + 12 * Math.floor(n / 7);
const accidentals = [1, 3, 6, 8, 10];
const isBlack = (note: number) => accidentals.includes(note % 12);
function keyboard(shift: number) {
  const start = 69 + shift,
    end = start + 12;
  const first = start - Number(isBlack(start)),
    last = end + Number(isBlack(end));
  const full = Array.from({ length: last - first + 1 }, (_, i) => first + i);
  const width = 100 / full.filter((n) => !isBlack(n)).length;
  let whites = 0;
  return full.map((n) => {
    const black = isBlack(n);
    const left = width * (whites - (black ? 0.34 : 0));
    if (!black) whites++;
    return {
      pitch: n,
      degree: scale.indexOf(n - shift),
      black,
      left: left + "%",
      width: (black ? 0.68 : 1) * width + "%",
    };
  });
}
function usePhrase() {
  const [transpose, shift] = useState(0),
    [root, setRoot] = useState(0),
    [phrase, write] = useState([0, 2, 4, 2]),
    [push, setPush] = useState(false),
    [slot, pick] = useState(0);
  return {
    transpose,
    shift,
    root,
    setRoot,
    phrase,
    write,
    push,
    setPush,
    slot,
    pick,
  };
}
const Phrase = createContext<ReturnType<typeof usePhrase> | null>(null);
export function MusicSession({ children }: { children: ReactNode }) {
  const state = usePhrase();
  return <Phrase.Provider value={state}>{children}</Phrase.Provider>;
}
const advice = {
  deluge:
    "In a synth clip, hold Scale and tap the A audition pad. Cycle SHIFT + Scale to minor. Check the eight rows bottom to top. In Session, press and turn Vertical to transpose the scale clips together. Check the interval first.",
  mpc: "For an A sample, choose 16 LEVELS → NOTE VAR → TUNING with original pad 1. The natural-minor pads are 1, 3, 4, 6, 8, 9, 11, 13. Shift every pitched sample together to move the key.",
  digitakt:
    "For the A4 sample set SRC TUNE to +3 first. Hold FUNC + TRK, choose the root above, Aeolian and KB FOLD on. Trigs 9–16 cover one octave. A single audio track plays one note at a time.",
  field:
    "Find A between the second and third keys of a black group of three. Play the shapes in Synth. To transpose a take without changing its speed, replay the part in the new key.",
  xy: "Start on the third natural key, A. Use Brain for a key-aware shift on routed tracks. SHIFT + plus or minus moves a synth sequence by an octave.",
  ko: "With a single tuned sound, try KEYS + 1, then hold KEYS and set X to A and Y to minor. Check pads 1, 2, 3 against A, B, C before trusting this map. KEYS + plus or minus changes octave.",
  m8: "Use A natural minor. In Chain, +2 semitones is 02 and −2 is FE. Apply the same offset to each pitched part and leave drum tracks alone.",
};
export function Music({
  id,
  player,
  tempo,
}: {
  id: Instrument;
  player: Player;
  tempo: number;
}) {
  const {
    transpose,
    shift,
    root,
    setRoot,
    phrase,
    write,
    push,
    setPush,
    slot,
    pick,
  } = useContext(Phrase)!;
  const [mode, listen] = useState("");
  const names = [-4, -2, 1, 3, 5].includes(transpose)
    ? "C D♭ D E♭ E F G♭ G A♭ A B♭ B"
    : "C C♯ D D♯ E F F♯ G G♯ A A♯ B";
  const name = (n: number) => names.split(" ")[(n + transpose) % 12];
  const chordName = (n: number) =>
    name(scale[n]) + ["m", "°", "", "m", "m", "", ""][n];
  const tones = [root, root + 2, root + 4].map((n) => name(degree(n)));
  const selected = name(degree(phrase[slot]));
  const index = tones.indexOf(selected);
  const timing = leadSteps(push);
  const active = player.mode === "ear" ? mode : "";
  function play(kind: string, ch = root, melody = phrase, rhythm = push) {
    const grid: number[][] = refNotes.map(() => Array(16).fill(0));
    if (kind === "Scale") scale.forEach((n, i) => (grid[5][i * 2] = n));
    if (kind === "Note") grid[5][0] = degree(melody[slot]);
    if (kind === "Chord" || kind === "Together") {
      grid[4][0] = 57;
      grid[3][0] = 45;
    }
    if (kind === "Together" || kind === "Melody") {
      melody.forEach((d, i) => (grid[5][leadSteps(rhythm)[i]] = degree(d)));
      if (kind === "Together") {
        for (const s of [0, 8]) grid[0][s] = 36;
        for (const s of [4, 12]) grid[1][s] = 60;
        for (const s of [2, 6, 10, 14]) grid[2][s] = 72;
      }
    }
    listen(kind);
    player.play("ear", {
      grid,
      tempo,
      swing: 0,
      muted: [],
      chords: [ch, ch, ch, ch],
      transpose,
    });
  }
  function note(n: number) {
    const melody = phrase.map((v, i) => (slot === i ? n : v));
    write(melody);
    play("Note", root, melody);
  }
  const key = (
    d: number,
    label?: string,
    position?: ReturnType<typeof keyboard>[number],
  ) => {
    const v = name(degree(d));
    return (
      <button
        key={label ?? d}
        style={position && { left: position.left, width: position.width }}
        aria-label={
          (label
            ? (id === "digitakt" ? "Trig " : "Pad ") + label + " · "
            : "Choose ") +
          v +
          (d === 7 && !label ? " high" : "")
        }
        className={
          (position?.black ? "black " : "") +
          (tones.includes(v) ? "in-chord " : "") +
          (active === "Scale" && Math.floor(player.step / 2) === d
            ? "sounding"
            : "")
        }
        aria-pressed={phrase[slot] === d}
        onClick={() => note(d)}
      >
        {label && <small>{label}</small>}
        {v}
      </button>
    );
  };
  return (
    <div className="music-lab">
      <div className="pitch-line">
        <strong>{name(69)} natural minor</strong>
        <button onClick={() => play("Scale")}>▶ Scale</button>
      </div>
      <div className="pitch-line">
        <span>Transpose</span>
        <button
          aria-label="Down one semitone"
          disabled={transpose <= -5}
          onClick={() => {
            player.stop();
            shift(transpose - 1);
          }}
        >
          −
        </button>
        <button
          title="Reset to A minor"
          onClick={() => {
            player.stop();
            shift(0);
          }}
        >
          {transpose > 0 ? "+" : ""}
          {transpose} st
        </button>
        <button
          aria-label="Up one semitone"
          disabled={transpose >= 5}
          onClick={() => {
            player.stop();
            shift(transpose + 1);
          }}
        >
          +
        </button>
      </div>
      <div className="degrees">
        {scale.map((n, i) => (
          <span
            key={n}
            className={
              active === "Scale" && Math.floor(player.step / 2) === i
                ? "sounding"
                : ""
            }
          >
            {name(n)}
          </span>
        ))}
      </div>
      <p>
        {transpose
          ? "Same distances, new home. Shift melody, chords and bass together. The drums stay put. Tap the number to return to A minor."
          : advice[id]}
      </p>
      <h3>1 · Hear a chord</h3>
      <div className="minor-bank">
        {palette.map((p, i) => (
          <button
            key={p.name}
            aria-pressed={root === i}
            onClick={() => {
              setRoot(i);
              play("Chord", i);
            }}
          >
            {chordName(i)}
          </button>
        ))}
      </div>
      <p>
        Start on <b>{tones[0]}</b> and skip alternate scale notes. Play{" "}
        <b>{tones.join(" + ")}</b> over low {tones[0]}.{" "}
        {root === 1
          ? "The ° marks a diminished chord. Try resolving it to " +
            chordName(0) +
            "."
          : "Keep this chord while editing the tune."}
      </p>
      <h3>2 · Pick a slot, then a note</h3>
      <div className="tune-slots">
        {phrase.map((n, i) => (
          <button
            key={i}
            aria-pressed={i === slot}
            className={
              ["Melody", "Together"].includes(active) &&
              player.step >= timing[i] &&
              player.step < (timing[i + 1] ?? 16)
                ? "sounding"
                : ""
            }
            onClick={() => pick(i)}
          >
            <small>
              {id === "m8"
                ? "Row " + hex(timing[i], 1)
                : "Step " + (timing[i] + 1)}
            </small>
            {name(degree(n))}
          </button>
        ))}
      </div>
      {id === "digitakt" || id === "mpc" ? (
        <>
          <p>
            {id === "mpc"
              ? "16 Levels · original pad 1 · shaded pads are outside the scale"
              : "KB Fold on · start at trig 9 · top row continues one octave up"}
          </p>
          <div className={"minor-pads " + id + "-degrees"}>
            {scalePads(id).map(({ label, degree }) =>
              degree < 0 ? (
                <span key={label}>{label}</span>
              ) : (
                key(degree, label)
              ),
            )}
          </div>
        </>
      ) : id === "ko" ? (
        <div className="minor-pads">
          {padDegrees.map((d, i) =>
            key(
              d,
              pads[i]
                .replace(/^P/, "")
                .replace("DOT", ".")
                .replace("ENTER", "↵"),
            ),
          )}
        </div>
      ) : (
        <div className="minor-keys">
          {keyboard(transpose).map((k) =>
            k.degree === -1 ? (
              <i
                key={k.pitch}
                className={k.black ? "black" : ""}
                style={{ left: k.left, width: k.width }}
              />
            ) : (
              key(k.degree, undefined, k)
            ),
          )}
        </div>
      )}
      <p>
        <b>{selected}</b>{" "}
        {index < 0
          ? "belongs to the scale but sits outside this chord. Try it briefly before a mint note."
          : "is the " +
            ["root", "third", "fifth"][index] +
            ". " +
            [
              "Try ending here for rest.",
              "This gives the chord its bright or dark color.",
              "A steady landing that leaves room for a reply.",
            ][index]}
      </p>
      <h3>3 · Change the rhythm</h3>
      <div className="beat-strip">
        {Array.from({ length: 16 }, (_, s) => (
          <i
            key={s}
            className={
              (timing.includes(s) ? "hit " : "") +
              (["Together", "Melody"].includes(active) && s === player.step
                ? "sounding"
                : "")
            }
          />
        ))}
      </div>
      <div className="pitch-line">
        {["On beats", "Push ahead"].map((v, i) => (
          <button
            key={v}
            aria-pressed={push === !!i}
            onClick={() => {
              setPush(!!i);
              play("Together", root, phrase, !!i);
            }}
          >
            {v}
          </button>
        ))}
      </div>
      <div className="pitch-line">
        {["Melody", "Together"].map((v) => (
          <button
            key={v}
            aria-pressed={v === active}
            onClick={() => (active === v ? player.stop() : play(v))}
          >
            {v === active ? "■ Stop" : "▶ " + v}
          </button>
        ))}
      </div>
      <p>
        Compare the tune alone and over drums, bass and chords. Count four steps
        to a beat. Which note feels like the landing now?
      </p>
    </div>
  );
}
