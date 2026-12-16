import { soundGuides } from "./soundGuides";
import { Music } from "./Music";
import { useEffect, useState } from "react";
import {
  ChevronDown,
  Volume2,
  VolumeX,
  RotateCcw,
  Play,
  Square,
  Drum,
  Music2,
  ArrowRight,
  Minus,
  Plus,
} from "lucide-react";
import {
  colors,
  hex,
  names,
  note,
  pattern,
  pitch,
  progression,
  refNotes,
  volumes,
  type Pattern,
} from "./song";
import { Chords, type ChordProps } from "./Chords";
import { Harmony } from "./Harmony";
import { original, type Player } from "./audio";

export function PartPlayer({
  track,
  player,
  open,
}: {
  track: number;
  player: Player;
  open: () => void;
}) {
  const [together, setTogether] = useState(false);
  const playing = player.mode === "lesson";
  const muted = names
    .map((_, i) => i)
    .filter((i) => (together ? i > track : i !== track));
  return (
    <div className="part-player">
      <button
        className="soft"
        onClick={() => player.play("lesson", { ...original, muted })}
      >
        {playing ? (
          <Square size={13} fill="currentColor" />
        ) : (
          <Play size={14} fill="currentColor" />
        )}
        {playing ? "Stop" : "Hear " + names[track].toLowerCase()}
      </button>
      {track > 0 && (
        <label>
          <input
            type="checkbox"
            checked={together}
            onChange={() => {
              setTogether(!together);
              if (playing)
                player.mix.current.muted = names
                  .map((_, i) => i)
                  .filter((i) => (!together ? i > track : i !== track));
            }}
          />{" "}
          With band
        </label>
      )}
      <button className="text-action" onClick={open}>
        Playground <ArrowRight size={14} />
      </button>
    </div>
  );
}
export function Practice({
  player,
  grid,
  setGrid,
  chords,
  setChords,
}: ChordProps & { grid: Pattern; setGrid: (g: Pattern) => void }) {
  const [tab, setTab] = useState(0);
  const [tempo, setTempo] = useState(100);
  const [swing, setSwing] = useState(0);
  const [muted, setMuted] = useState<number[]>([]);
  const [solo, setSolo] = useState(-1);
  const recipe = soundGuides.m8.parts[solo];
  const [voice, setVoice] = useState(3);
  const [insert, setInsert] = useState(45);
  const [reset, setReset] = useState(false);
  const playing = player.mode === "lab";
  const off =
    solo === -1 ? muted : names.map((_, i) => i).filter((i) => i !== solo);
  const step = playing ? player.step % 16 : -1;
  const bar = playing ? Math.floor(player.step / 16) % 4 : 0;
  const settings = { tempo, swing, grid, muted: off };
  useEffect(() => {
    if (playing) player.mix.current = settings;
  });
  function edit(i: number, j: number) {
    const g = grid.map((row) => [...row]);
    const n = voice === i ? insert : refNotes[i];
    g[i][j] = g[i][j] === n ? 0 : n;
    if (i !== voice) {
      setVoice(i);
      setInsert(refNotes[i]);
    }
    setGrid(g);
  }
  return (
    <div className="subpage">
      <div className="eyebrow">NIGHT DRIVE &nbsp; / &nbsp; 4 BAR LOOP</div>
      <h1>Playground</h1>
      <div className="tabs">
        <button
          aria-selected={tab === 0}
          onClick={() => {
            player.stop();
            setTab(0);
          }}
        >
          Pattern editor
        </button>
        <button
          aria-selected={tab === 1}
          onClick={() => {
            player.stop();
            setTab(1);
          }}
        >
          Melody & chords
        </button>
        <button
          aria-selected={tab === 2}
          onClick={() => {
            player.stop();
            setTab(2);
          }}
        >
          Chord builder
        </button>
        <button
          aria-selected={tab === 3}
          onClick={() => {
            player.stop();
            setTab(3);
          }}
        >
          A minor
        </button>
      </div>
      {tab === 3 ? (
        <div className="ear-page">
          <Music id="m8" tempo={100} player={player} />
        </div>
      ) : tab === 2 ? (
        <div className="ear-page">
          <Chords player={player} chords={chords} setChords={setChords} />
          <section>
            <h2>Find a new progression</h2>
            <p>
              Pick a starting chord, then look for one note it shares with the
              next. Try singing that note over both. Keeping a voice still makes
              the other parts easier to follow.
            </p>
            <h3>Try Am · Dm · F · Em</h3>
            <p>
              A works over the first three. Step down to G on Em and back to A
              when the loop returns. Now try B instead of G. Listen for the
              version that wants to come home.
            </p>
            <h3>Bring back the hook</h3>
            <p>
              The chord builder saves your four choices separately and plays the
              original rhythm and hook. If the lead feels tense, change its
              longest note to a chord tone on a cloned M8 phrase.
            </p>
          </section>
        </div>
      ) : tab === 1 ? (
        <div className="ear-page">
          <Harmony player={player} />
          <section>
            <h2>A minor by ear</h2>
            <p>
              Use A, B, C, D, E, F and G. Start with a short, singable line.
              Mint dots mark the three notes in the current chord. Use them as
              landing points, especially on strong beats.
            </p>
            <h3>Change the ground</h3>
            <p>
              Hold the tune steady and switch from Am to F to C to G. Try ending
              on G over the G chord, then on A. Which ending makes you want to
              hear the next bar?
            </p>
            <h3>Give it a pocket</h3>
            <p>
              Add drums and bass. Switch on Early notes. Keep that rhythm while
              changing just one note. If the line feels busy, leave one note out
              on the M8.
            </p>
            <h3>Take it to Phrase</h3>
            <p>
              Use the four row numbers and pitches shown here on a new lead
              phrase. Keep a single instrument and velocity to start. This
              listening exercise resets when you leave it.
            </p>
          </section>
        </div>
      ) : (
        <>
          <p>
            Try a variation before entering it on your M8. Toggle a step,
            isolate a part, or pick a pitch and place it. Your pattern saves
            here in this browser.
          </p>
          <section className="lab panel">
            <div className="transport">
              <button
                className="primary"
                onClick={() => player.play("lab", settings)}
              >
                {playing ? (
                  <Square size={15} fill="currentColor" />
                ) : (
                  <Play size={15} fill="currentColor" />
                )}
                {playing ? "Stop" : "Play loop"}
              </button>
              <label>
                {tempo} BPM{" "}
                <input
                  type="range"
                  min="65"
                  max="150"
                  value={tempo}
                  onChange={(e) => setTempo(+e.target.value)}
                />
              </label>
              <label>
                Groove{" "}
                <select
                  aria-label="Groove"
                  value={swing}
                  onChange={(e) => setSwing(+e.target.value)}
                >
                  {[0, 1, 2].map((s) => (
                    <option key={s} value={s}>
                      0{6 + s} / 0{6 - s}
                    </option>
                  ))}
                </select>
              </label>
              <button className="soft" onClick={() => setReset(!reset)}>
                <RotateCcw size={15} />
                Reset
              </button>
            </div>
            {reset && (
              <div className="reset">
                Replace your edits with the original loop?{" "}
                <button
                  onClick={() => {
                    setGrid(pattern);
                    setTempo(100);
                    setSolo(-1);
                    setMuted([]);
                    setReset(false);
                    setSwing(0);
                  }}
                >
                  Reset loop
                </button>
                <button onClick={() => setReset(false)}>Cancel</button>
              </div>
            )}
            <div className="barline">
              {progression.map((chord, i) => (
                <span key={chord} className={bar === i ? "accent" : ""}>
                  0{i + 1} &nbsp;{chord}
                </span>
              ))}
            </div>
            <div className="scrollable">
              <div className="seq">
                <div className="lane">
                  <div />{" "}
                  {pattern[0].map((_, j) => (
                    <small key={j} className={step === j ? "accent" : ""}>
                      {hex(j, 1)}
                    </small>
                  ))}
                </div>
                {grid.map((row, i) => (
                  <div
                    key={i}
                    className={"lane " + (off.includes(i) ? "muted" : "")}
                    style={{ "--part": colors[i] } as React.CSSProperties}
                  >
                    <div className="channel">
                      <button
                        aria-label={"Mute " + names[i]}
                        aria-pressed={muted.includes(i)}
                        onClick={() => {
                          setSolo(-1);
                          setMuted(
                            muted.includes(i)
                              ? muted.filter((v) => v !== i)
                              : [...muted, i],
                          );
                        }}
                      >
                        {off.includes(i) ? (
                          <VolumeX size={16} />
                        ) : (
                          <Volume2 size={16} />
                        )}
                      </button>
                      <button
                        onClick={() => {
                          setVoice(i);
                          setInsert(refNotes[i]);
                        }}
                        aria-pressed={voice === i}
                      >
                        {names[i]}
                      </button>
                      <button
                        aria-label={"Solo " + names[i]}
                        onClick={() => setSolo(solo === i ? -1 : i)}
                        aria-pressed={solo === i}
                      >
                        S
                      </button>
                    </div>
                    {row.map((n, j) => (
                      <button
                        key={j}
                        aria-label={names[i] + " row " + hex(j, 1)}
                        aria-pressed={!!n}
                        className={"pad " + (step === j ? "current" : "")}
                        onClick={() => edit(i, j)}
                      >
                        {n && i >= 3 ? note(pitch(i, n, bar)) : ""}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            {recipe && (
              <p className="preset-listen" aria-live="polite">
                <strong>
                  {recipe.bank} · {recipe.preset}
                </strong>{" "}
                {recipe.listen}
              </p>
            )}
            <div className="paint">
              {voice < 3 ? <Drum size={18} /> : <Music2 size={18} />}
              <b>{names[voice]}</b>
              {voice >= 3 && (
                <>
                  <button
                    aria-label="Lower pitch"
                    className="soft"
                    disabled={insert <= 28}
                    onClick={() => setInsert(insert - 1)}
                  >
                    <Minus size={14} />
                  </button>
                  <strong>{note(insert)}</strong>
                  <button
                    aria-label="Raise pitch"
                    className="soft"
                    disabled={insert >= 91}
                    onClick={() => setInsert(insert + 1)}
                  >
                    <Plus size={14} />
                  </button>
                </>
              )}
              <span>
                {voice >= 3
                  ? "Base pitch in bar 1. Tap a matching note to clear it."
                  : "Tap a cell to add or remove a hit."}
              </span>
            </div>
            <details>
              <summary>
                Enter this pattern on the M8 <ChevronDown size={16} />
              </summary>
              <p>
                Use the phrase rows below for the first bar. Repeat drums and
                lead across the chain. Use the bass transpose lesson for track
                4. For chords use the minor instrument in bar 1, then major on
                roots moved −4, +3 and −2 semitones in bars 2–4. Set OFF before
                the next chord for a gap.
              </p>
              {grid.map((row, i) => (
                <p key={i}>
                  <b style={{ color: colors[i] }}>
                    {names[i]} · V {volumes[i]}{" "}
                  </b>
                  {row
                    .map((n, j) => (n ? hex(j, 1) + " " + note(n) : ""))
                    .filter(Boolean)
                    .join(" · ") || "Silent"}
                </p>
              ))}
            </details>
          </section>
          <div className="callout">
            <div>
              <b>Try it by ear</b>
              <p>
                Mute the kick, add a quiet space in the bass on row 0, then
                bring the kick back. Put a hat on F to hear the difference
                between straight and swung grooves.
              </p>
            </div>
          </div>
          <p className="fine">
            A browser sketch with approximate sounds and envelopes. This grid
            runs horizontally. Read the numbers left to right, then enter them
            top to bottom in Phrase view. No M8 connection or file transfer
            needed.
          </p>
        </>
      )}
    </div>
  );
}
