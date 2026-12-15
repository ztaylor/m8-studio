import { SketchPad, type DraftProps } from "./SketchPad";
import { Music } from "./Music";
import { useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronRight,
  Maximize2,
  X,
  Map,
} from "lucide-react";
import { type Step, type View } from "./course";
import { form, hex, pattern, note, volumes, sections } from "./song";

const keyInfo: Record<string, string> = {
  SHIFT:
    "Hold SHIFT with a direction to change views. SHIFT + PLAY starts the song from editing views.",
  EDIT: "Tap EDIT to enter a value. Hold with ← → for small changes or ↑ ↓ for large ones.",
  OPTION:
    "OPTION backs out of menus. Hold it first, then tap SHIFT to mute a track.",
  PLAY: "PLAY starts or stops the current phrase, chain or song. In Instrument, EDIT + PLAY previews a sound.",
  "↑": "Move up one row. SHIFT + ↑ goes from Song to Project, or from Phrase to Groove.",
  "↓": "Move down one row. SHIFT + ↓ goes from Song to Mixer and from Mixer to Effects.",
  "←": "Move left one column. SHIFT + ← steps back from Phrase to Chain, then to Song.",
  "→": "Move right one column. Hold SHIFT and move right to follow a note from Song to Instrument.",
};
const arrows: Record<string, typeof ArrowUp> = {
  "↑": ArrowUp,
  "↓": ArrowDown,
  "←": ArrowLeft,
  "→": ArrowRight,
};
export function Keys({ value }: { value: string }) {
  return (
    <span className="keys">
      {value.split(" · ").map((gesture, index) => (
        <span className="m8-gesture" key={index}>
          {index > 0 && <span aria-hidden="true">·</span>}
          {gesture.split(" ").map((k, i) => {
            const Icon = arrows[k];
            if (Icon)
              return (
                <kbd key={i} aria-label={k}>
                  <Icon size={18} strokeWidth={2.5} />
                </kbd>
              );
            if (k in keyInfo || k === "TOUCH") return <kbd key={i}>{k}</kbd>;
            return (
              <span key={i}>{k === ">" ? <ChevronRight size={15} /> : k}</span>
            );
          })}
        </span>
      ))}
    </span>
  );
}
const example = [
  ["00", "01", "02", "03", "04", "05", "06", "07"],
  ["00", "01", "02", "03", "08", "05", "06", "07"],
  ["00", "01", "02", "03", "04", "05", "09", "0A"],
  ["0B", "01", "02", "03", "08", "05", "09", "0A"],
];
const instructions: Partial<Record<View, string[]>> = {
  Project: [
    "TEMPO        100.00",
    "TRANSPOSE    00",
    "GROOVE       00 DEFAULT",
    "SCALE        00 CHROMATIC",
    "LIVE QUANTIZE   CHAIN LEN",
    "",
    "MIDI     SETTINGS MAPPINGS",
    "",
    "NAME      NIGHT DRIVE",
    "PROJECT   LOAD SAVE NEW",
    "EXPORT    RENDER BUNDLE",
    "CLEAR     UNUSED",
    "INST.     VIEW INST.POOL",
    "",
    "TIME STATS   VIEW",
    "SYSTEM    SETTINGS USB_DRIVE",
  ],
  Mixer: [
    "OUTPUT VOL    60",
    "",
    "1  2  3  4  5  6  7  8",
    "96 80 70 80 60 70 C0 C0",
    "",
    "MX  DE  RE      MIX  80",
    "80  80  80      LIM  00",
    "INPUT   00      OTT  00",
    "USB     00      DJF  80",
    "                EQ   00",
  ],
  Groove: [
    "0   06",
    "1   06",
    "2   --",
    "3   --",
    "4   --",
    "5   --",
    "",
    "PPQN  24",
  ],
  Render: [
    "SONG ROW START    00",
    "SONG ROW LAST     05",
    "REPEAT SONG       00",
    "",
    "TRACKS  1 2 3 4 5 6 - -",
    "",
    "MODFX     ON",
    "DELAY     ON",
    "REVERB    ON",
    "LIMITER   ON",
    "",
    "MODE      16 BIT",
    "NAME      NIGHT DRIVE",
    "",
    "MIXED      STEMS",
  ],
  Effects: [
    "MODFX    CHORUS",
    "MOD DEPTH    20",
    "WIDTH        FF",
    "",
    "DELAY",
    "TIME L:R     10 10",
    "FEEDBACK     28",
    "WIDTH        E0",
    "",
    "REVERB",
    "SIZE         70",
    "DECAY        40",
    "SHIMMER      00",
  ],
  Scope: [
    "MIX       80",
    "LIM       00",
    "PEAK      -6 dB",
    "ATK       04",
    "REL       00",
    "",
    "DJF       80",
    "OTT       00",
  ],
  EQ: [
    "LOW     LOWCUT",
    "FREQ    80 Hz",
    "Q       0.70",
    "",
    "MID     BELL",
    "HIGH    HI.SHELF",
  ],
  Scale: [
    "KEY     A",
    "",
    "C   ON",
    "C#  OFF",
    "D   ON",
    "D#  OFF",
    "E   ON",
    "F   OFF",
    "F#  OFF",
    "G   ON",
    "G#  OFF",
    "A   ON",
    "A#  OFF",
    "B   OFF",
    "",
    "NAME   MINOR PENT.",
  ],
  Settings: [
    "BACKLIGHT",
    "FONT OPTIONS",
    "THEME",
    "NOTE PREVIEW",
    "REC. COUNT IN",
    "METRONOME VOL",
    "SONG TEMPLATE",
    "USB AUDIO MODE",
    "USB MAIN OUT",
    "LINE-IN GATE",
    "HP PROTECTION",
  ],
  MIDI: [
    "SYNC IN      OFF",
    "SYNC OUT     CLOCK+TRANSP.",
    "REC. NOTE CHAN  01",
    "RECORD VELOCITY ON",
    "CONTROL MAP CHANNEL 01",
    "",
    "TRACK    CHAN   MODE",
    "1         01    MONO",
    "2         02    MONO",
  ],
  Theme: [
    "BACKLIGHT    80",
    "FONT OPTIONS",
    "MODE        RGB",
    "",
    "BACKGROUND",
    "FOREGROUND",
    "CURSOR",
    "HIGHLIGHT",
    "",
    "LOAD    SAVE",
  ],
  Files: ["/..", "/DEMOS", "NIGHT DRIVE"],
  Table: [
    "  N  V   FX1   FX2   FX3",
    "0 00 --  ---00 ---00 ---00",
    "1 03 --  ---00 ---00 ---00",
    "2 07 --  ---00 ---00 ---00",
    "3 0C --  ---00 ---00 ---00",
    "4 -- --  HOP00 ---00 ---00",
  ],
  Sample: [
    "SRC   MIC",
    "VOL   40",
    "ARM   00",
    "PLAY  --",
    "",
    "START",
    "",
    "SELECT",
    "LOOP REGION",
    "SLICE MARKER",
    "PROCESS   CROP",
    "",
    "NAME    FOUR TAPS",
    "SAVE    OVERWRITE",
  ],
  Pool: [
    "   INST.       DRY  MFX",
    "00 MACROSYNTH  C0   00",
    "01 MACROSYNTH  C0   00",
    "02 WAVSYNTH    C0   00",
    "03 WAVSYNTH    C0   00",
    "04 HYPERSYNTH  C0   10",
    "05 HYPERSYNTH  C0   10",
    "06 WAVSYNTH    C0   00",
  ],
};
const cyan = "#64edff",
  pink = "#ff719e",
  white = "#e5e6f5",
  dim = "#787f9c",
  yellow = "#ffe482",
  green = "#70f7be";
function screenRows(view: View, focus: string, track: number) {
  const id = hex(track);
  switch (view) {
    case "Render":
      if (focus === "QUICK")
        return [
          "SELECTION TO SAMPLE",
          "",
          "QUICK RENDER",
          "REALTIME",
          "EXTERNAL ONLY",
        ];
      break;
    case "MIDI":
      if (focus === "MAP")
        return [
          "MAPPINGS",
          "",
          "SRC   TOUCH X",
          "DEST  CUTOFF",
          "MIN   40",
          "MAX   C0",
        ];
      break;
    case "Sample":
      if (focus === "TR")
        return ["SRC    TR1", "VOL    40", "PLAY   00", "", "START"];
      break;
    case "Instrument": {
      const types: Record<string, string> = {
        WAVETABLES: "MACROSYNTH",
        ALGO: "FM SYNTH",
        RATIO: "FM SYNTH",
        SCAN: "WAVSYNTH",
        PORT: "EXTERNAL",
      };
      const type =
        types[focus] ??
        [
          "MACROSYNTH",
          "MACROSYNTH",
          "WAVSYNTH",
          "WAVSYNTH",
          "HYPERSYNTH",
          "WAVSYNTH",
        ][track];
      const settings: Record<string, string[]> = {
        MACROSYNTH: [
          "SHAPE      " +
            (focus === "WAVETABLES" ? "WAVETABLES" : track ? "SNARE" : "KICK"),
          "TIMBRE     " + (track ? "60" : "50"),
          "COLOR      " + (track ? "90" : "68"),
        ],
        HYPERSYNTH: [
          "CHORD   00 03 07 00 00 00",
          "SHIFT      00",
          "SWARM      18",
          "WIDTH      90",
          "SUBOSC     00",
        ],
        WAVSYNTH: [
          "SHAPE      " +
            (focus === "SCAN"
              ? "WT"
              : track === 2
                ? "NOISE"
                : track === 3
                  ? "SAW"
                  : "PULSE 50%"),
          "SIZE       00",
          "MULT       00",
          "WARP       00",
          "SCAN       00",
        ],
        EXTERNAL: ["PORT       MIDI", "INPUT      LINE IN", "CHANNEL    01"],
        "FM SYNTH": [
          "ALGO       00",
          "OP A       SIN",
          "RATIO      1.00",
          "LEV        40",
          "FB         00",
        ],
      };
      return [
        "TYPE    " + type,
        "NAME    " + ["KICK", "SNARE", "HATS", "BASS", "PAD", "LEAD"][track],
        "TRANSP. " + (track < 3 ? "OFF" : "ON") + "    TBL.TIC 01",
        "",
        ...settings[type],
        "",
        "FILTER     " + (track < 3 ? "OFF" : "LP"),
        "CUTOFF     " + (track === 5 ? "88" : "70"),
        "RES        10",
        "",
        "DRY C0   MFX 00  DEL 28",
        "REV 16   PAN 80",
      ];
    }
    case "Modulation":
      return [
        "MOD 1    " + (focus === "ATK" ? "ADSR" : focus),
        "DEST     " +
          (focus === "LFO" ? "CUTOFF" : focus === "AHD" ? "MOD1" : "VOLUME"),
        "AMT      40",
        "",
        ...(focus === "LFO"
          ? ["OSC      TRI", "TRIG     FREE", "FREQ     10"]
          : focus === "TRIG ENV"
            ? ["SRC      80", "ATK      00", "HOLD     01", "DEC      08"]
            : focus === "AHD"
              ? ["ATK      00", "HOLD     00", "DEC      06"]
              : ["ATK      06", "DEC      10", "SUS      60", "REL      06"]),
      ];
    case "FX":
      return [
        "ARP  ARC  CHA  DEL  GRV",
        "GGR  HOP  INS  KIL  RND",
        "RNL  RET  REP  RTO  RMX",
        "NTH  PSL  PBN  PVB  PVX",
        "SCA  SCG  SNG  SED  TBL",
        "THO  TIC  TBX  TPO  TSP",
        "NXT  OFF  MTT",
      ];
    case "Groove":
      if (focus === "07")
        return ["0   07", "1   05", "2   --", "3   --", "", "PPQN   24"];
      break;
    case "Chain": {
      const ph = track === 5 ? "06" : id;
      return [
        "  PH TSP",
        ...Array.from({ length: 15 }, (_, i) => {
          const entry =
            focus === "chords"
              ? ["04 00", "05 00", "05 07", "05 02"][i]
              : focus === "silent"
                ? "FD 00"
                : focus === "clone" && i === 3
                  ? "07 00"
                  : focus === "00" && i
                    ? "-- 00"
                    : ph +
                      " " +
                      (focus === "transpose"
                        ? ["00", "FC", "03", "FE"][i]
                        : "00");
          return hex(i, 1) + " " + (i < 4 ? entry : "-- 00");
        }),
      ];
    }
  }
  return instructions[view] ?? [];
}
function Screen({ step, track }: { step: Step; track: number }) {
  const { view, focus } = step;
  if (focus === "register" || focus === "fill") track = 5;
  const song = !step.example && (view === "Song" || view === "Live");
  const intro = song && !focus;
  const cursor =
    focus === "clone" ? [4, 5] : focus === "return" ? [4, 0] : [0, track];
  const rows = screenRows(view, focus, track).map((row) =>
    view === "Scale" && focus === "minor"
      ? row
          .replace("F   OFF", "F   ON")
          .replace("B   OFF", "B   ON")
          .replace("MINOR PENT.", "NATURAL MINOR")
      : row,
  );
  const grid =
    focus === "arranged" ||
    focus === "clone" ||
    focus === "return" ||
    view === "Live"
      ? form
      : focus === "full"
        ? Array(6).fill(example[0].slice(0, 6))
        : intro
          ? example
          : focus === "drums"
            ? [["00", "01"]]
            : [["00"]];
  const id = hex(track === 5 ? 6 : track);
  const label = step.example
    ? view
    : view === "Phrase" || view === "Instrument"
      ? view +
        " " +
        (focus === "major"
          ? "05"
          : focus === "experiment"
            ? "FE"
            : focus === "answer" || focus === "sample" || focus === "fill"
              ? ""
              : view === "Instrument" &&
                  ["ALGO", "RATIO", "SCAN", "WAVETABLES", "PORT"].includes(
                    focus,
                  )
                ? ""
                : id)
      : view === "Chain"
        ? view +
          " " +
          (focus === "silent" ? "06" : focus === "clone" ? "" : hex(track))
        : view;
  return (
    <svg
      viewBox="0 0 300 204"
      className="screen"
      role="img"
      aria-label={label + " diagram"}
      aria-description={step.example
        ?.map((s) => s.replace(/^\*/, "Selected "))
        .join(", ")}
    >
      <rect width="300" height="204" fill="#060811" />
      <polyline
        fill="none"
        stroke={cyan}
        strokeWidth="1"
        points={Array.from({ length: 294 }, (_, i) =>
          [
            i + 3,
            10 +
              Math.sin(i * 0.31) * Math.cos(i * 0.075) * Math.sin(i * 0.93) * 8,
          ].join(","),
        ).join(" ")}
      />
      <g
        fontSize="10.4"
        fill={white}
        fontWeight="600"
        fontFamily="IBM Plex Mono, monospace"
      >
        <text x="7" y="30" fontSize="12.2" fill={cyan}>
          {label.toUpperCase()}
        </text>
        <text x="241" y="30" fill={white}>
          {step.example ? "M8" : intro ? "T▸120" : "T▸100"}
        </text>
        <path stroke={white} d="M279 22h14v7h-14z M295 24v3" />
        <path stroke={green} strokeWidth="4" d="M281 25.5h10" />
        {song && (
          <>
            {Array.from({ length: 8 }, (_, i) => (
              <text key={i} x={35 + 26 * i} y={46} fill={i === 0 ? pink : cyan}>
                {i + 1}
              </text>
            ))}
            {Array.from({ length: 16 }, (_, i) => (
              <g key={i} transform={"translate(0 " + (56 + i * 9.25) + ")"}>
                <text x="6" y="0" fill={i === 0 ? pink : i % 4 ? dim : cyan}>
                  {hex(i)}
                </text>
                {Array.from({ length: 8 }, (_, j) => {
                  const n = grid[i]?.[j];
                  return (
                    <g key={j}>
                      {i === cursor[0] && j === cursor[1] && (
                        <rect
                          x={29 + 26 * j}
                          y="-8.7"
                          width="18"
                          height="10"
                          fill={pink}
                        />
                      )}
                      <text
                        x={31 + 26 * j}
                        fill={
                          i === cursor[0] && j === cursor[1]
                            ? "black"
                            : n
                              ? [
                                  white,
                                  white,
                                  yellow,
                                  green,
                                  white,
                                  white,
                                  white,
                                  white,
                                ][j]
                              : "#565f7d"
                        }
                      >
                        {n || "--"}
                      </text>
                    </g>
                  );
                })}
              </g>
            ))}
          </>
        )}
        {!step.example && view === "Phrase" && (
          <>
            <text x="7" y="45" fill={cyan} xmlSpace="preserve">
              {" "}
              N V I FX1 FX2 FX3
            </text>
            {Array.from({ length: 16 }, (_, i) => {
              const n =
                focus === "empty"
                  ? 0
                  : focus === "experiment" || focus === "sample"
                    ? i
                      ? 0
                      : focus === "sample"
                        ? 60
                        : 69
                    : focus === "major"
                      ? i
                        ? 0
                        : 53
                      : focus === "answer" && i === 12
                        ? 67
                        : focus === "ghost" && i === 15
                          ? 72
                          : focus === "first" &&
                              i !== pattern[track].findIndex(Boolean)
                            ? 0
                            : pattern[track][i];
              const off = track >= 4 && i === 15 && focus !== "sample";
              const fx = ["---00", "---00", "KIL01", "OFF09", "---00", "---00"][
                track
              ];
              return (
                <g key={i} transform={"translate(0 " + (56 + i * 9.25) + ")"}>
                  <text x="7" fill={i % 4 ? dim : pink}>
                    {hex(i, 1)}
                  </text>
                  <text x="26" fill={n ? green : off ? pink : dim}>
                    {n ? note(n) : off ? "OFF" : "---"}
                  </text>
                  <text x="57" fill={n ? yellow : dim}>
                    {n
                      ? focus === "ghost" && i === 15
                        ? "20"
                        : volumes[track]
                      : "--"}
                  </text>
                  <text x="82" fill={n ? cyan : dim}>
                    {n ? (focus === "major" ? "05" : id) : "--"}
                  </text>
                  <text x="107" fill={n && fx !== "---00" ? pink : dim}>
                    {n ? fx : "---00"}
                  </text>
                  <text x="145" fill={dim}>
                    ---00 ---00
                  </text>
                </g>
              );
            })}
          </>
        )}
        {step.example?.map((line, i) => {
          const highlighted = line.startsWith("*");
          return (
            <g key={i} transform={"translate(7 " + (51 + i * 15) + ")"}>
              {highlighted && (
                <rect
                  x="-2"
                  y="-11.5"
                  width="289"
                  height="14"
                  rx="2"
                  fill="#4a1a37"
                />
              )}
              <text
                xmlSpace="preserve"
                fontSize="13"
                fill={highlighted ? pink : i === 0 ? cyan : white}
              >
                {highlighted ? line.slice(1) : line}
              </text>
            </g>
          );
        })}
        {!step.example &&
          !song &&
          view !== "Phrase" &&
          rows.map((row, i) => {
            const active = focus && row.includes(focus);
            return (
              <text
                key={i}
                x="8"
                y={48 + i * 9.7}
                xmlSpace="preserve"
                fill={active ? pink : i % 3 === 0 ? cyan : white}
              >
                {row}
              </text>
            );
          })}
        {!step.example && (
          <g transform="translate(246 53)">
            {Array.from({ length: 8 }, (_, i) => (
              <text key={i} y={10 * i} fill={i === track ? pink : dim}>
                {i + 1}{" "}
                {intro
                  ? ["C-2", "C-4", "---", "A-2", "A-3", "---", "---", "---"][i]
                  : "---"}
              </text>
            ))}
            {Array.from({ length: 12 }, (_, i) => (
              <rect
                key={i}
                x={i * 3.65}
                y={83}
                width="2.8"
                height={i % 3 ? 11 : 7}
                fill={i === 0 ? pink : dim}
              />
            ))}
            <text y="114" fill={dim}>
              P
            </text>
            <text y="124" fill={cyan}>
              SCPI T
            </text>
            <text y="134" fill={dim}>
              V
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}
const locations: [View, number, number, string][] = [
  ["Scale", 3, 1, "Set keys and quantize pitches. From Phrase go up twice."],
  ["Pool", 4, 1, "Browse instruments. From Instrument go up twice."],
  ["Project", 1, 2, "Tempo, files, settings and render. Up from Song."],
  ["Groove", 3, 2, "Change ticks per step. Up from Phrase."],
  ["Modulation", 4, 2, "Envelopes and LFOs. Up from Instrument."],
  [
    "Song",
    1,
    3,
    "Arrange chains across eight tracks. Stop here when heading left.",
  ],
  ["Chain", 2, 3, "List up to 16 phrases. Go right on a Song chain."],
  [
    "Phrase",
    3,
    3,
    "Enter notes, volume, instruments and FX. Right from Chain.",
  ],
  [
    "Instrument",
    4,
    3,
    "Shape the sound. Right from a Phrase with an instrument.",
  ],
  [
    "Table",
    5,
    3,
    "Sequence changes inside an instrument. Right from Instrument.",
  ],
  ["Mixer", 1, 4, "Balance levels, EQ and limiting. Down from Song."],
  ["Effects", 1, 5, "Shared ModFX, delay and reverb. Down from Mixer."],
];
export function ViewMap({ view }: { view: View }) {
  const [selected, setSelected] = useState<View>(
    locations.find((l) => l[0] === view)?.[0] ?? "Song",
  );
  return (
    <div className="view-map">
      <h3>Move between views</h3>
      <p>
        Hold SHIFT and tap a direction. Select a view below to see its role.
      </p>
      <div className="map-grid">
        {locations.map(([v, x, y]) => (
          <button
            key={v}
            aria-pressed={selected === v}
            style={{ gridColumn: x, gridRow: y }}
            onClick={() => setSelected(v)}
          >
            {(
              { Modulation: "Mods", Instrument: "Inst." } as Partial<
                Record<View, string>
              >
            )[v] || v}
          </button>
        ))}
      </div>
      <div className="map-explain">
        <strong>{selected}</strong>{" "}
        {locations.find((l) => l[0] === selected)?.[3]}
      </div>
    </div>
  );
}
function Arrangement() {
  return (
    <div className="arrangement">
      <h3>Song view</h3>
      <p>Each row lasts four bars. Chain 06 holds four empty phrases.</p>
      <table>
        <thead>
          <tr>
            <th>Row</th>
            {["K", "S", "H", "B", "C", "L"].map((v) => (
              <th key={v}>{v}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {form.map((row, i) => (
            <tr key={i}>
              <th>
                {hex(i)} {sections[i]}
              </th>
              {row.map((v, j) => (
                <td key={j} className={v === "06" ? "silent" : ""}>
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p>Kick · Snare · Hats · Bass · Chords · Lead</p>
    </div>
  );
}
const positions: Record<string, number[]> = {
  "↑": [28, 53],
  "←": [8, 66.5],
  "↓": [28, 66.5],
  "→": [48, 66.5],
  OPTION: [52.8, 49.5],
  EDIT: [72.8, 49.5],
  SHIFT: [28, 83],
  PLAY: [48, 83],
};
export function M8Hardware({
  step,
  track = 0,
  highlighted = "",
  selected = "",
  select,
}: {
  step: Step;
  track?: number;
  highlighted?: string;
  selected?: string;
  select?: (key: string) => void;
}) {
  return (
    <div
      className={
        "hardware" + (highlighted.includes("TOUCH") ? " touch-hint" : "")
      }
    >
      <Screen step={step} track={track} />
      <span className="mic" />
      <span className="m8-mark">
        <i />
        M8
      </span>
      <div className="vents" />
      <div className="vents vent-r" />
      {Object.entries(positions).map(([key, [x, y]]) => {
        const Icon = arrows[key];
        const style = { left: x + "%", top: y + "%" };
        const label = Icon ? <Icon size="49%" strokeWidth={2.3} /> : key;
        if (!select)
          return (
            <span key={key} className="hw-key" style={style}>
              {label}
            </span>
          );
        return (
          <button
            key={key}
            className={
              "hw-key " +
              (highlighted.split(" ").includes(key) ? "lit " : "") +
              (selected === key ? "pressed" : "")
            }
            style={style}
            data-key={key}
            aria-label={"Explain " + key}
            aria-pressed={selected === key}
            onClick={() => select(key === selected ? "" : key)}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
export type M8Panel = "M8" | "Sketch" | "A minor";
export function Device({
  step,
  track = 0,
  expanded = false,
  zoom,
  draft,
  saveDraft,
  player,
  cursor,
  startPanel = "M8",
}: DraftProps & {
  startPanel?: M8Panel;
  step: Step;
  track?: number;
  expanded?: boolean;
  zoom: (panel: M8Panel) => void;
}) {
  const [selected, select] = useState("");
  const [panel, setPanel] = useState(startPanel);
  const [phase, setPhase] = useState(-1);
  const groups = step.cue?.split("|") ?? [];
  const highlighted = phase < 0 ? step.keys : groups[phase];
  const instrument = panel === "M8";
  const [map, setMap] = useState(false);
  const showMap = step.view === "Map" || map;
  return (
    <section
      className={"device-pane " + (expanded ? "large" : "")}
      aria-label="Device guide"
    >
      <div className="device-head">
        <div className="desk-tabs m8-tabs">
          {(["M8", "Sketch", "A minor"] as const).map((tab) => (
            <button
              key={tab}
              aria-pressed={panel === tab}
              onClick={() => {
                player.stop();
                setMap(false);
                select("");
                setPanel(tab);
              }}
            >
              {tab}
            </button>
          ))}
        </div>
        <div>
          {instrument && step.view !== "Map" && (
            <button
              className={"icon-btn " + (map ? "accent" : "")}
              title={map ? "Show step" : "View map"}
              aria-label={map ? "Show step" : "View map"}
              onClick={() => {
                setMap(!map);
                select("");
              }}
            >
              <Map size={17} />
            </button>
          )}
          <button
            className="icon-btn"
            onClick={() => zoom(panel)}
            title={expanded ? "Close" : "Enlarge diagram"}
            aria-label={expanded ? "Close" : "Enlarge diagram"}
          >
            {expanded ? <X size={20} /> : <Maximize2 size={16} />}
          </button>
        </div>
      </div>
      <div className={"device-stage" + (instrument ? "" : " draft-stage")}>
        {panel === "Sketch" ? (
          <SketchPad {...{ draft, saveDraft, player, cursor }} />
        ) : panel === "A minor" ? (
          <Music id="m8" tempo={draft.tempo} player={player} />
        ) : showMap ? (
          <ViewMap view={step.view} />
        ) : step.view === "Arrangement" ? (
          <Arrangement />
        ) : (
          <M8Hardware {...{ step, track, highlighted, selected, select }} />
        )}
      </div>
      {instrument && !showMap && groups.length > 1 && (
        <div className="cue-strip m8-cues" aria-label="Highlight a gesture">
          <button
            aria-pressed={phase === -1}
            onClick={() => {
              select("");
              setPhase(-1);
            }}
          >
            All
          </button>
          {groups.map((g, i) => (
            <button
              key={i}
              aria-pressed={phase === i}
              onClick={() => {
                select("");
                setPhase(phase === i ? -1 : i);
              }}
            >
              {g}
            </button>
          ))}
        </div>
      )}
      {selected && (
        <button className="key-help" onClick={() => select("")}>
          <b>{selected}</b> {keyInfo[selected]}
          <X size={14} />
        </button>
      )}
    </section>
  );
}
