import { DelugeRoll } from "./DelugeRoll";
import { soundGuides } from "./soundGuides";
import { Samples } from "./Samples";
import { hasBank } from "./banks";
import { stepPosition } from "./samplers";
import { Music } from "./Music";
import { padVoicing } from "./song";
import { Controls, type DisplaySetting } from "./Controls";
import { useState, useEffect } from "react";
import {
  Check,
  ChevronRight,
  Maximize2,
  X,
  Play,
  Square,
  Search,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import { type Course, catalog, score, prefix } from "./library";
import type { Player } from "./audio";
import {
  palette,
  colors,
  refNotes,
  names,
  scale,
  letter,
  type Pattern,
} from "./song";
import type { Step } from "./course";

export function completed(c: Course) {
  try {
    return (
      JSON.parse(localStorage.getItem(prefix(c.id) + "complete") || "[]")
        .length || 0
    );
  } catch {
    return 0;
  }
}
export function CourseList({
  active,
  close,
}: {
  active: Course;
  close: () => void;
}) {
  return (
    <div className="library">
      {catalog.map((c) => (
        <button
          key={c.id}
          aria-label={c.name}
          aria-current={c === active}
          className={"cover " + c.id}
          onClick={() => {
            close();
            location.hash = c.id;
          }}
        >
          <span>
            <small>
              {c.genre} · {c.song}
            </small>
            <strong>{c.name}</strong>
            {c.technique}
            <em>
              {completed(c)} / {c.lessons.length} lessons
            </em>
          </span>
          {c === active ? <Check /> : <ChevronRight />}
        </button>
      ))}
      <a href="#" className="all-courses" onClick={close}>
        Open course library <ArrowRight size={16} />
      </a>
    </div>
  );
}
export function Sequence({ value }: { value: string }) {
  return (
    <div className="sequence">
      {value.split(" → ").map((key, i) => (
        <span key={i}>
          {i > 0 && <ArrowRight size={13} />}
          <kbd>{key}</kbd>
        </span>
      ))}
    </div>
  );
}
export function Guides({ c }: { c: Course }) {
  return (
    <div className="sources">
      <p>
        Follow {c.name} on the hardware. Choose a gesture under Hardware to
        isolate its controls. Tap a key or knob for help. Displays are
        illustrative. The middle tab shows the song example. Open A minor to try
        notes, chords and rhythms. Browser previews use synthesized examples.
        The sound of presets, samples and performance effects will vary.
      </p>
      <p>
        <a href={c.guide} target="_blank" rel="noreferrer">
          {c.id === "mpc"
            ? "Akai · MPC2000 Operator’s Manual (mirror)"
            : c.id === "digitakt"
              ? "Elektron · Digitakt User Manual"
              : c.id === "deluge"
                ? "Deluge Community · Feature guide"
                : "Teenage Engineering · " + c.name + " guide"}{" "}
          ↗
        </a>
      </p>
      <a
        href={
          c.firmware.startsWith("https:")
            ? c.firmware
            : "https://teenage.engineering/downloads/" + c.firmware
        }
        target="_blank"
        rel="noreferrer"
      >
        {c.id === "mpc"
          ? "MPC-Tutor archive · original manual and OS " +
            c.os +
            " supplements"
          : c.id === "deluge"
            ? "Community firmware " + c.os + " · Derbyshire"
            : "Firmware notes · OS " + c.os}{" "}
        ↗
      </a>
      <p>
        In the steps, + means hold together, → means do in order. Steps count
        from 1. Each group of four steps makes a beat at the default 1/16 rate.
        The music exercises are listening suggestions. The manual link covers
        the hardware used to play them.
      </p>
    </div>
  );
}
type GuideProps = { c: Course; open: (lesson: number, step?: number) => void };
const lessonSteps = (c: Course) =>
  c.lessons.flatMap((l, n) => l.steps.map((s, i) => ({ s, l, n, i })));
export function SoundGuide({ c, open }: GuideProps) {
  const guide = soundGuides[c.id];
  const steps = lessonSteps(c);
  return (
    <details className="guide-details preset-guide">
      <summary>
        {c.song} · {guide.title}
      </summary>
      <p>{guide.intro}</p>
      {guide.parts.map(({ part, bank, preset, listen, tracks, step }, i) => {
        const target = steps.find(({ s }) => s.title === step);
        return (
          <button
            key={part}
            disabled={!target}
            title={step}
            aria-label={part + " · " + preset + " · Open " + step}
            aria-describedby={"listen-" + i}
            onClick={() => target && open(target.n, target.i)}
          >
            <b
              style={{
                color: c.id === "m8" ? colors[tracks[0]] : laneColor(c, i),
              }}
            >
              {part}
            </b>
            <strong>
              {preset} <small>{bank}</small>
            </strong>
            <ChevronRight size={17} aria-hidden="true" />
            <span id={"listen-" + i}>{listen}</span>
          </button>
        );
      })}
      <p>{guide.note}</p>
      <footer>
        {guide.links.map(([label, url]) => (
          <a key={url} href={url} target="_blank" rel="noreferrer">
            {label} ↗
          </a>
        ))}
      </footer>
    </details>
  );
}
export function Index({ c, open }: GuideProps) {
  return (
    <div className="subpage">
      <div className="eyebrow">{c.name}</div>
      <h1>Control guide</h1>
      <SoundGuide c={c} open={open} />
      <details className="guide-details">
        <summary>Manual, firmware & notation</summary>
        <Guides c={c} />
      </details>
      <StepIndex c={c} open={open} />
    </div>
  );
}
export function StepIndex({ c, open }: GuideProps) {
  const [q, set] = useState("");
  const [chapter, filter] = useState(-1);
  const query = q.trim().toLowerCase();
  // A pasted browser path should match one complete path, even when
  // another step mentions the same engine and part separately.
  const terms = query.includes("→") ? [query] : query.split(/\s+/);
  const hits = lessonSteps(c)
    .filter(({ l }) => chapter < 0 || l.group === chapter)
    .filter(({ l, s }) => {
      const text = [
        c.chapters[l.group].title,
        l.title,
        l.goal,
        s.keys,
        s.view,
        s.example?.join(" "),
        s.body,
        s.tip,
        s.title,
      ]
        .join(" ")
        .toLowerCase();
      return terms.every((w) => text.includes(w));
    });
  return (
    <>
      <label className="filter">
        <Search size={17} />
        <input
          type="search"
          value={q}
          onChange={(e) => set(e.target.value)}
          placeholder="Find a control or technique…"
        />
      </label>
      <div className="topic-picker">
        <select
          value={chapter}
          aria-label="Filter by chapter"
          onChange={(e) => filter(Number(e.target.value))}
        >
          <option value={-1}>All chapters</option>
          {c.chapters.map((group, index) => (
            <option value={index} key={index}>
              {group.title}
            </option>
          ))}
        </select>
        <small>
          {hits.length} {hits.length === 1 ? "step" : "steps"}
        </small>
      </div>
      <div className="control-guide">
        {hits.map(({ l, s, n, i }) => (
          <button key={n + "-" + i} onClick={() => open(n, i)}>
            <span>
              {s.title}
              <small>{l.title}</small>
            </span>
            <code>{s.keys}</code>
            <ChevronRight size={16} />
          </button>
        ))}
        {!hits.length && <p>Try another control, or search for “bass”.</p>}
      </div>
    </>
  );
}
const caption: Record<string, string> = {
  tracks: "Layer mixer",
  form: "Song order",
  keys: "Play the notes",
  chords: "Chord shapes",
  loop: "Tape loop",
  beat: "Drum pattern",
  lead: "Hook rhythm",
  bass: "Bass pattern",
  pads: "Pad assignments",
  kit: "Pad assignments",
  stabs: "Chord rhythm",
};
const cutOrder = [1, 1, 2, 3, 4];
const counter = (i: number) =>
  "1." + (Math.floor(i / 4) + 1) + "." + ((i % 4) + 1);
const laneColor = (c: Course, i: number) =>
  c.id === "field"
    ? ["#72bbff", "#e6bb79", "#bdcadf", "#ff8952"][i]
    : colors[c.layers[i][1][0]];
const blank = () => Array(16).fill(0);
function audition(
  player: Player,
  tr: number,
  n: number,
  c?: Course,
  offset = 0,
  bar = 0,
) {
  const grid = refNotes.map(blank);
  grid[tr][offset] = n;
  player.play(
    "ear",
    {
      ...(c ? score(c) : {}),
      grid,
      muted: [],
      swing: 0,
      tempo: c?.tempo ?? 115,
    },
    bar * 16 + offset,
  );
}
function PianoKeys({
  player,
  tones,
  choose,
  selected,
}: {
  player: Player;
  tones: string[];
  choose?: (n: number) => void;
  selected?: number;
}) {
  const [note, press] = useState<number>();
  return (
    <div className="pocket-piano">
      {scale.map((n, i) => (
        <button
          key={n}
          className={tones.includes(letter(n)) ? "tone" : ""}
          aria-pressed={(selected ?? note) === n}
          onClick={() => {
            press(n);
            choose?.(n);
            audition(player, 5, n);
          }}
        >
          {letter(n)}
          {[0, 2, 3, 5, 6].includes(i) && <i />}
        </button>
      ))}
    </div>
  );
}
function Transport({
  active,
  label,
  click,
}: {
  active: boolean;
  label: string;
  click: () => void;
}) {
  return (
    <button className="primary" onClick={click}>
      {active ? (
        <Square size={13} fill="currentColor" />
      ) : (
        <Play size={13} fill="currentColor" />
      )}
      {active ? "Stop" : label}
    </button>
  );
}
export type PanelView = "samples" | "hardware" | "minor" | "score";
export function SessionPanel({
  c,
  step,
  player,
  zoom,
  expanded,
  startMusic,
  screen,
  startBar,
}: {
  c: Course;
  step: Step;
  player: Player;
  zoom: (music: PanelView, bar: number) => void;
  screen: DisplaySetting;
  startBar?: number;
  expanded?: boolean;
  startMusic?: PanelView;
}) {
  const f = step.focus;
  const [solo, setSolo] = useState(-1),
    [bar, setBar] = useState(startBar ?? (step.bar ?? 1) - 1),
    [pos, locate] = useState(0);
  const roll =
    c.id === "deluge" && ["beat", "bass", "lead", "chords"].includes(f);
  const notes = f === "keys" || f === "chords";
  const lanes = f === "tracks" || f === "loop" || f === "form";
  const form = f === "form";
  const showPresets = lanes && !form;
  const sounds = soundGuides[c.id];
  const kit = f === "kit";
  const channels =
    f === "pads"
      ? [5]
      : kit || f === "beat"
        ? [0, 1, 2]
        : f === "lead"
          ? [5]
          : f === "bass"
            ? [3]
            : f === "stabs"
              ? [4]
              : [];

  const [display, setDisplay] = useState(startMusic ?? "hardware");
  const bank = hasBank(c);
  const sampler = c.id === "mpc" || c.id === "digitakt" ? c.id : null;
  const controls = display === "hardware";
  const guide = display === "minor";
  function change(view: PanelView) {
    player.stop();
    setDisplay(view);
  }
  const mix = score(c);
  const live = player.mode === "lesson",
    running = live || player.mode === "song" || player.mode === "chords";
  const stepIndex = running ? player.step % 16 : pos;
  const column = running ? Math.floor(player.step / 16) % 4 : bar;
  const chord = palette[c.progression[column]];
  const scene = player.mode === "song" ? Math.floor(player.step / 64) : bar;
  const group = solo < 0 ? [] : c.layers[solo][1];
  const muted = refNotes.flatMap((_, i) =>
    solo >= 0
      ? !group.includes(i)
        ? [i]
        : []
      : notes && i !== 3 && i !== 4
        ? [i]
        : channels.length && !channels.includes(i)
          ? [i]
          : [],
  );
  function loop() {
    player.play("lesson", { ...mix, muted }, roll ? bar * 16 : 0);
  }
  function hear(index: number) {
    setBar(index);
    player.play("ear", { ...mix, muted: [0, 1, 2, 5] }, index * 16);
  }
  function isolate(index: number) {
    const next = solo === index ? -1 : index;
    setSolo(next);
    if (live)
      player.mix.current.muted = refNotes.flatMap((_, i) =>
        next < 0 || c.layers[next][1].includes(i) ? [] : [i],
      );
  }
  const row = f === "lead" ? 3 : f === "bass" ? 1 : f === "stabs" ? 2 : 0;
  return (
    <section className={"desk " + (expanded ? "big" : "")}>
      <div className="desk-top">
        <div className={"desk-tabs" + (bank ? " sampler-tabs" : "")}>
          <button aria-pressed={controls} onClick={() => change("hardware")}>
            Hardware
          </button>
          <button
            aria-pressed={display === "score"}
            onClick={() => change("score")}
          >
            {f === "loop" && c.id !== "field" ? "Layer mixer" : caption[f]}
          </button>
          <button aria-pressed={guide} onClick={() => change("minor")}>
            A minor
          </button>
          {bank && (
            <button
              aria-pressed={display === "samples"}
              onClick={() => change("samples")}
            >
              Samples
            </button>
          )}
        </div>
        <button
          className="icon-btn"
          aria-label={expanded ? "Close" : "Enlarge diagram"}
          onClick={() => zoom(display, bar)}
        >
          {expanded ? <X size={17} /> : <Maximize2 size={17} />}
        </button>
      </div>
      <div className={"desk-display" + (controls ? " hardware-display" : "")}>
        <div className="readout">
          <b>
            {controls || guide || display === "samples"
              ? c.name
              : c.song + " · example"}
          </b>
          <span>{c.tempo} BPM</span>
        </div>
        {display === "samples" && bank ? (
          <Samples key={c.id} c={c} player={player} />
        ) : guide ? (
          <Music id={c.id} player={player} tempo={c.tempo} />
        ) : controls ? (
          <Controls
            screen={screen}
            id={c.id as Exclude<typeof c.id, "m8">}
            title={step.title}
            map={roll ? { part: f, bar } : undefined}
            cue={step.cue!}
            tempo={c.tempo}
          />
        ) : lanes ? (
          <>
            <div
              className={showPresets ? "lane-grid preset-lanes" : "lane-grid"}
            >
              <div>
                {(form
                  ? c.id === "mpc"
                    ? ["02", "03", "01", "04", "01", "02"]
                    : c.id === "deluge"
                      ? ["1", "5", "9", "13", "17", "21"]
                      : c.id === "field" || c.id === "digitakt"
                        ? [1, 2, 3, 4, 5, 6]
                        : [1, 2, 3, 4, 5, 4]
                  : c.progression.map((v) => palette[v].name)
                ).map((v, i) => (
                  <span key={i}>{v}</span>
                ))}
              </div>
              {c.layers.map(([name, tracks], i) => (
                <button
                  key={name}
                  aria-description={
                    showPresets
                      ? sounds.parts[i].bank + " " + sounds.parts[i].preset
                      : undefined
                  }
                  aria-pressed={solo === i}
                  disabled={form}
                  onClick={() => isolate(i)}
                  style={{
                    color: laneColor(c, i),
                    opacity: solo === -1 || solo === i ? 1 : 0.7,
                  }}
                >
                  <b>
                    {name}
                    {showPresets && (
                      <small aria-hidden="true">{sounds.parts[i].preset}</small>
                    )}
                  </b>
                  {(form ? c.arrangement : c.progression.map(() => tracks)).map(
                    (parts, j) => (
                      <i
                        className={
                          (parts.includes(tracks[0]) ? "recorded " : "") +
                          (running &&
                          (form ? Math.floor(player.step / 64) : column) === j
                            ? "head"
                            : "")
                        }
                        key={j}
                      />
                    ),
                  )}
                </button>
              ))}
            </div>
            <p>
              {form
                ? (c.id === "ko"
                    ? "Scene × 4 positions"
                    : c.id === "deluge"
                      ? "Start bar"
                      : c.id === "field"
                        ? "Lap"
                        : c.id === "mpc"
                          ? "Sequence"
                          : c.id === "digitakt"
                            ? "Song row"
                            : "Scene") + " · 4 bars per column"
                : sounds.title + " · Tap a layer to solo"}
            </p>
            {showPresets && (
              <p className="preset-listen" aria-live="polite">
                {solo < 0
                  ? "Tap a part for a listening test. Tap again to hear the mix. The browser approximates the parts. Try the sounds on your instrument."
                  : sounds.parts[solo].listen}
              </p>
            )}
          </>
        ) : roll ? (
          <DelugeRoll
            part={f}
            bar={column}
            selectBar={(i) => {
              player.stop();
              setBar(i);
            }}
            position={running ? stepIndex : -1}
            player={player}
          />
        ) : notes ? (
          <>
            <div className="shape-grid">
              {c.progression.map((v, i) => (
                <button
                  key={i}
                  aria-pressed={column === i}
                  onClick={() => hear(i)}
                >
                  <small>
                    {c.id === "xy" ? "Step " + (1 + i * 4) : "Bar " + (i + 1)}
                  </small>
                  <strong>
                    {c.id === "ko" && v === 0 ? "Am7" : palette[v].name}
                  </strong>
                  {padVoicing(palette[v], c.id).tones.join(" ")}
                </button>
              ))}
            </div>
            <PianoKeys
              key={column}
              player={player}
              tones={padVoicing(chord, c.id).tones}
            />
            <p>
              {c.id === "ko"
                ? "C · E · G above a low A. Tap a bar to hear both."
                : "Tap a chord or try a white key"}
            </p>
          </>
        ) : kit || f === "pads" ? (
          <div className="pads-wrap">
            <div className="mini-pads">
              {["7", "8", "9", "4", "5", "6", "1", "2", "3", ".", "0", "↵"].map(
                (v) => {
                  const hit = kit
                    ? ["1", "2", "3"].indexOf(v)
                    : v === "9"
                      ? 5
                      : -1;
                  return (
                    <button
                      key={v}
                      disabled={hit < 0}
                      style={{ background: colors[hit] }}
                      onClick={() => audition(player, hit, refNotes[hit], c)}
                    >
                      {v}
                    </button>
                  );
                },
              )}
            </div>
            <div>
              {kit ? (
                <>
                  A · KIT
                  <br />1 Kick
                  <br />2 Snare
                  <br />3 Hat
                </>
              ) : (
                <>
                  C · SOURCE
                  <br />9 Voice
                  <br />
                  <br />D · SLICES
                  <br />4 pieces
                </>
              )}
            </div>
          </div>
        ) : (
          <>
            {sampler && (
              <div className="score-bars">
                {c.progression.map((v, i) => (
                  <button
                    key={i}
                    aria-pressed={column === i}
                    onClick={() => {
                      player.stop();
                      setBar(i);
                    }}
                  >
                    <small>
                      {c.id === "mpc" ? "Bar" : "Page"} {i + 1}
                    </small>
                    {palette[v].name}
                  </button>
                ))}
              </div>
            )}
            <div className="rhythm">
              {channels.map((i) => (
                <div key={i}>
                  <b style={{ color: colors[i] }}>
                    {i === 5 && c.id === "ko" ? "Cuts" : names[i]}
                  </b>
                  {c.grid[i].map((v, j) => (
                    <button
                      key={j}
                      aria-label={names[i] + " step " + (j + 1)}
                      className={
                        ((running ? player.step % 16 : pos) === j
                          ? "cursor "
                          : "") + (j % 4 === 0 ? "down" : "")
                      }
                      style={{ background: v ? colors[i] : undefined }}
                      onClick={() => {
                        locate(j);
                        if (v) {
                          setBar(column);
                          audition(player, i, v, c, j, sampler ? column : 0);
                        }
                      }}
                    >
                      {v && i === 5
                        ? c.id === "ko"
                          ? cutOrder[
                              c.grid[i].slice(0, j).filter(Boolean).length
                            ]
                          : letter(v)
                        : ""}
                    </button>
                  ))}
                </div>
              ))}
              <div>
                <b />
                {blank().map((_, i) => (
                  <span key={i}>{i % 4 === 0 ? i + 1 : ""}</span>
                ))}
              </div>
            </div>
            <p>
              {c.id === "digitakt"
                ? f === "beat"
                  ? "T1–3 Kit"
                  : c.layers[channels[0]][0]
                : c.layers[row][0]}{" "}
              ·{" "}
              {c.id === "ko"
                ? counter(running ? player.step % 16 : pos)
                : "STEP " + ((running ? player.step % 16 : pos) + 1)}
            </p>
            {sampler && (
              <p className="step-position">
                {stepPosition(
                  sampler,
                  column,
                  stepIndex,
                  c.grid,
                  c.progression,
                  f,
                )}
              </p>
            )}
            {!sampler && channels.length === 1 && (
              <div className="note-strip">
                {f === "bass"
                  ? c.progression
                      .map((v) => palette[v].tones[0])
                      .join("   ·   ")
                  : f === "lead"
                    ? c.id === "ko"
                      ? "Cut · cut · that · beat · up"
                      : c.grid[5].filter(Boolean).map(letter).join("   ·   ")
                    : c.id === "ko"
                      ? "C · E · G over A = Am7"
                      : "A  C  E"}
              </div>
            )}
          </>
        )}
      </div>
      {!guide && display !== "samples" && (
        <div className="desk-bottom">
          <Transport
            active={form ? player.mode === "song" : live}
            click={form ? () => player.play("song", mix) : loop}
            label={
              form
                ? "Hear arrangement"
                : notes
                  ? "Hear changes"
                  : lanes
                    ? "Play layers"
                    : f === "pads"
                      ? "Hear cuts"
                      : kit
                        ? "Hear beat"
                        : "Hear part"
            }
          />
          <span>
            {form
              ? "Bars " + (scene * 4 + 1) + "–" + (scene * 4 + 4)
              : solo >= 0
                ? c.layers[solo][0]
                : notes
                  ? padVoicing(chord, c.id).tones.join(" · ")
                  : c.song + " · loop"}
          </span>
        </div>
      )}
    </section>
  );
}
type Tools = {
  c: Course;
  grid: Pattern;
  setGrid: (g: Pattern) => void;
  chords: number[];
  setChords: (v: number[]) => void;
  player: Player;
};
export function Workshop({
  c,
  grid,
  setGrid,
  chords,
  setChords,
  player,
}: Tools) {
  const [tempo, speed] = useState(c.tempo),
    [swing, feel] = useState(c.swing),
    [off, mute] = useState<number[]>([]),
    [pitch, pick] = useState(69);
  const settings = {
    ...score(c),
    leadBars: undefined,
    chords,
    tempo,
    swing,
    grid,
    muted: off,
  };
  const playing = player.mode === "lab",
    bar = playing ? Math.floor(player.step / 16) % 4 : 0;
  useEffect(() => {
    if (playing) player.mix.current = settings;
  }, [playing, grid, chords, tempo, swing, off]);
  function edit(i: number, j: number) {
    const n = i === 5 ? pitch : refNotes[i];
    setGrid(
      grid.map((r, a) =>
        i === a ? r.map((v, b) => (j === b ? (v === n ? 0 : n) : v)) : r,
      ),
    );
  }
  return (
    <div className="subpage">
      <div className="eyebrow">
        {c.song} · {c.name}
      </div>
      <h1>Playground</h1>
      <p>
        Repeat one bar of rhythm over four bars of harmony. Tap a part to mute
        it. Pick a lead note below, then place it on the bottom row. Your
        pattern and chords save here.
      </p>
      <div className="panel workshop">
        <div className="tool-strip">
          <Transport
            label="Play loop"
            active={playing}
            click={() => player.play("lab", settings)}
          />
          <label>
            {tempo} BPM
            <input
              type="range"
              min="60"
              max="170"
              value={tempo}
              onChange={(e) => speed(+e.target.value)}
            />
          </label>
          <label>
            Swing {Math.round(swing * 100)}%
            <input
              type="range"
              min="0"
              max="1"
              step=".05"
              value={swing}
              onChange={(e) => feel(+e.target.value)}
            />
          </label>
          <button
            className="soft"
            onClick={() => {
              setGrid(c.grid);
              setChords(c.progression);
              mute([]);
              speed(c.tempo);
              feel(c.swing);
              pick(69);
            }}
          >
            <RotateCcw size={14} />
            Reset
          </button>
        </div>
        <div className="scroll-steps">
          <div className="rhythm">
            <div>
              <b />
              {blank().map((_, i) => (
                <span key={i}>{i + 1}</span>
              ))}
            </div>
            {grid.map((line, i) => (
              <div key={i} style={{ opacity: off.includes(i) ? 0.4 : 1 }}>
                <button
                  aria-label={"Mute " + names[i]}
                  aria-pressed={off.includes(i)}
                  style={{ color: colors[i] }}
                  onClick={() =>
                    mute(
                      off.includes(i)
                        ? off.filter((n) => n !== i)
                        : [...off, i],
                    )
                  }
                >
                  {i === 5 && c.id === "ko" ? "Chops" : names[i]}
                </button>
                {line.map((v, j) => (
                  <button
                    key={j}
                    aria-label={names[i] + " step " + (j + 1)}
                    aria-pressed={!!v}
                    className={
                      (playing && player.step % 16 === j ? "cursor " : "") +
                      (j % 4 === 0 ? "down" : "")
                    }
                    style={{ background: v ? colors[i] : undefined }}
                    onClick={() => edit(i, j)}
                  >
                    {v && i === 5 ? letter(v) : ""}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="shape-grid">
          {chords.map((v, i) => (
            <label key={i} className={playing && bar === i ? "current" : ""}>
              Bar {i + 1}
              <select
                aria-label={"Chord " + (i + 1)}
                value={v}
                onChange={(e) =>
                  setChords(
                    chords.map((x, j) => (i === j ? +e.target.value : x)),
                  )
                }
              >
                {palette.map((p, k) => (
                  <option value={k} key={k}>
                    {c.id === "ko" && p.name === "Am" ? "Am7" : p.name}
                  </option>
                ))}
              </select>
              {padVoicing(palette[v], c.id).tones.join(" ")}
            </label>
          ))}
        </div>
        <PianoKeys
          player={player}
          selected={pitch}
          choose={pick}
          tones={padVoicing(palette[chords[bar]], c.id).tones}
        />
        <p>
          Mint keys fit the{" "}
          {c.id === "ko" && chords[bar] === 0
            ? "Am7"
            : palette[chords[bar]].name}{" "}
          chord. Try landing on one, then approach it from a neighboring key.
          Auditioning a key pauses the loop.
        </p>
        <p>
          {c.id === "field"
            ? "Play the rhythm by hand on tape. The three drum rows share T3. Try voicing one note an octave lower for a smoother change."
            : c.id === "xy"
              ? "Use normal scale for drums, bass and pluck. On track 7 at 4× step duration, place the four chord shapes on 1, 5, 9 and 13."
              : c.id === "mpc"
                ? "Each step is 24 clocks. Repeat the rhythm over four bars. Pick the matching bass pad in 16 Levels and a sampled chord for each bar. New chord choices need new samples."
                : c.id === "digitakt"
                  ? "Copy the rhythm across four pages. Set T4 NOTE and T5 sample locks for each bar. Capture any new chord shapes first."
                  : c.id === "deluge"
                    ? "One screen at 1/16 zoom. Repeat this rhythm over four bars. The guided song varies the lead each bar. Here you can try one phrase over all four chords."
                    : "Each block of four steps is a beat. Step 7 reads 1.2.3. To play different chords per bar, extend B and C to four bars. Am uses C E G above the bass for Am7. The Chops row stands in for your samples."}
        </p>
      </div>
    </div>
  );
}
