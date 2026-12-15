import { DelugePanel } from "./DelugePanel";
import { SamplerPanel } from "./SamplerPanel";
import { useId, useState, type ReactNode } from "react";
import {
  controlName,
  explain,
  gestures,
  cueLabel,
  naturals,
  pads,
  parameters,
  type DeviceId,
} from "./hardware";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const legend: Record<string, string> = {
  SYNTH: "∿",
  DRUM: "◉",
  TAPE: "⚯",
  MIXER: "▥",
  INSTRUMENT: "∿",
  AUXILIARY: "AX",
  ARRANGE: "▦",
  MIX: "▥",
  INPUT: "MIC",
  OUTPUT: "COM",
  SAMPLE: "●",
  PROJECT: "P",
  TEMPO: "♩",
  HELP: "?",
  SEQ: "⋯",
  PLAYER: "⋯",
  BAR: "BAR",
  LIFT: "↑",
  DROP: "↓",
  SPLIT: "✂",
  LEFT: "←",
  RIGHT: "→",
  REC: "●",
  PLAY: "▶",
  STOP: "■",
  PLUS: "+",
  MINUS: "−",
  SHIFT: "shift",
};
const glyphs: Record<string, string> = {
  SYNTH: "M11 23q0 10 4 6t3-8 4-5 3 7 4 6 3-8 4-5",
  INSTRUMENT: "M10 22Q16 10 22 22T34 22",
  DRUM: "M23 32a10 10 0 1 1 .1 0 M23 21v11m-3-11h6",
  TAPE: "M15 28a6 6 0 1 1 .1 0h16a6 6 0 1 1 .1 0",
  MIXER: "M14 28V18m6 10V13m6 15v-7m6 7V16",
  MIX: "M15 30V15h16v15zM15 15l16 15m0-15L15 30",
  PROJECT: "M16 30l3-11 13-7-6 13zM15 32l9-10",
  HELP: "M20 31v-4q-10 1-7-8c1-7 21-8 21 1q1 8-10 7l-4 4",
  ARRANGE: "M10 20h8v6h-8zM19 20h8v6h-8zM28 20h8v6h-8z",
  AUXILIARY: "M11 23h24m-15-3h6v6h-6Z",
  INPUT: "M15 30l12-12m0 0a3 3 0 1 1 .1 .1",
  SAMPLE: "M11 23h4l3-5 5 11 4-14 3 8h5",
  TEMPO: "M16 31l6-17h2l6 17zM22 26l7-11",
  LIFT: "M15 31h16M23 26V14m-7 7 7-7 7 7",
  DROP: "M15 31h16M23 14v12m-7-7 7 7 7-7",
  SPLIT: "M17 22a3 3 0 1 1 0-.1l15 6M17 24a3 3 0 1 0 0 .1l15-6",
};
const knobColor = ["#202d53", "#bf915b", "#9c9b99", "#fa5620"];
const opgray = ["#29292c", "#69696f", "#adafb4", "#f4f3f6"];
const charcoal = "#24262a",
  ivory = "#efeeeb",
  orange = "#fd5720";
const marks = [
  "•••",
  "Ⅱ",
  "÷",
  "◿",
  "↗",
  "↘",
  "rnd",
  "∕",
  "⌒",
  "♬",
  "↪",
  "◌",
  "✳",
  "⊙",
];
export type DisplaySetting = readonly [boolean, (segment: boolean) => void];
export function Controls({
  screen,
  id,
  cue,
  map,
  tempo,
  title,
}: {
  id: DeviceId;
  screen?: DisplaySetting;
  cue?: string;
  map?: { part: string; bar: number };
  tempo: number;
  title: string;
}) {
  const segment = screen?.[0] ?? false;
  const [chosen, pick] = useState("");
  const [phase, choose] = useState(-1);
  const uid = useId();
  const ko = id === "ko",
    xy = id === "xy";
  const stages = cue ? gestures(cue) : [];
  const hits = phase < 0 ? stages.flat() : stages[phase];
  const fill = (k: string) => "url(#" + uid + k + ")";

  const focus =
    hits.find((k) => !["SHIFT", "REC", "STOP"].includes(k)) || hits[0];
  const current = chosen || focus;
  const button = (
    k: string,
    x: number,
    y: number,
    w: number,
    h: number,
    content: ReactNode,
    round = 5,
  ) => {
    if (cue === undefined)
      return (
        <g key={k} transform={"translate(" + x + " " + y + ")"}>
          {content}
        </g>
      );
    const lit = hits.includes(k),
      selected = chosen === k;
    const name = controlName(id, k);
    return (
      <g
        key={k}
        role="button"
        tabIndex={0}
        transform={"translate(" + x + " " + y + ")"}
        className={"te-key " + (lit ? "lit " : "") + (selected ? "picked" : "")}
        data-control={k}
        aria-pressed={selected}
        aria-label={
          "Explain " +
          name +
          (k.startsWith("n") ? (k[1] === name ? " upper" : " lower") : "")
        }
        onClick={() => pick(selected ? "" : k)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            pick(selected ? "" : k);
          }
        }}
      >
        <title>{name}</title>
        <rect width={w} height={h} fill="transparent" />
        {content}
        {(lit || selected) && (
          <>
            <rect
              x={1}
              y={1}
              width={w - 2}
              height={h - 2}
              rx={round}
              stroke="#0e151b"
              strokeWidth={6}
              fill="none"
            />
            <rect
              x={1}
              y={1}
              width={w - 2}
              height={h - 2}
              rx={round}
              stroke={selected ? "#fff37a" : "#51ffcf"}
              strokeWidth={4}
              fill={
                selected
                  ? "#ffdc4244"
                  : k === "GRID"
                    ? "#28fdc716"
                    : "#28fdc766"
              }
            />
          </>
        )}
        <rect
          className="key-outline"
          x={1}
          y={1}
          width={w - 2}
          height={h - 2}
          rx={round}
          fill="none"
        />
      </g>
    );
  };
  function encoder(k: string, x: number, y: number, r: number, tint: string) {
    return button(
      k,
      x - r,
      y - r,
      r * 2,
      r * 2,
      <>
        <circle cx={r} cy={r + 3} r={r - 3} fill="#0007" />
        <circle
          cx={r}
          cy={r}
          r={r - 3}
          fill={xy ? fill("dark") : fill("light")}
          stroke="#18192491"
          strokeWidth="1.5"
        />
        <circle cx={r} cy={r + 1} r={r * 0.65} fill="#1116" />
        <circle cx={r} cy={r - 1} r={r * 0.62} fill={tint} />
        <circle cx={r} cy={r - 1} r={r * 0.62} fill={fill("glint")} />
      </>,
      r,
    );
  }
  function key(
    k: string,
    col: number,
    row: number,
    label = legend[k] ?? k,
    height = 1,
    cap?: string,
  ) {
    const x = 14 + 48 * col,
      y = 14 + row * 48,
      h = height * 48 - 2;
    const black = cap === "black",
      step = /^S\d/.test(k);
    const base = black
      ? charcoal
      : step
        ? "hsl(225,5%," + (24 + Number(k.slice(1)) * 4.3) + "%)"
        : xy
          ? fill("dark")
          : fill("light");
    const ink =
      k === "REC" || k === "INPUT" || k === "SAMPLE"
        ? orange
        : step && Number(k.slice(1)) > 8
          ? charcoal
          : xy || black
            ? "#efeff0"
            : "#4a494b";
    return button(
      k,
      x,
      y,
      46,
      h,
      <>
        <rect width="46" height={h} rx="3" fill={xy ? "#29292d" : "#d0ceca"} />
        <rect x="5" y="6" width="36" height={h - 8} rx="16" fill="#08091865" />
        <rect
          x="5"
          y="4"
          width="36"
          height={h - 9}
          rx="16"
          fill={base}
          stroke={xy ? "#55565c" : "#bcbab8"}
        />
        {step && (
          <circle
            cx="23"
            cy="10"
            r="3"
            fill={hits.includes(k) ? orange : ink}
          />
        )}
        {glyphs[k] ? (
          <path
            d={glyphs[k]}
            fill="none"
            stroke={ink}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : /^N/.test(k) ? (
          <>
            <text x="23" y="22" fontSize="15" fill={ink}>
              {label}
            </text>
            <text x="23" y="33" fontSize="9" fill={ink}>
              {
                ["IN", "OUT", "LOOP", "BRK", "REV", "REP", "M1", "M2"][
                  Number(label) - 1
                ]
              }
            </text>
          </>
        ) : (
          <text
            x={23}
            y={h / 2 + (step ? 10 : 5)}
            fill={ink}
            fontSize={label.length > 3 ? 11 : label.length > 1 ? 14 : 20}
          >
            {label}
          </text>
        )}
      </>,
    );
  }
  const op = (id === "field" || xy) && (
    <>
      <rect
        x="1"
        y="1"
        width="880"
        height="314"
        rx="16"
        fill={xy ? fill("case") : fill("silver")}
        stroke={xy ? "#52535a" : "#f2f2f0"}
        strokeWidth="2"
      />
      <rect
        x="13"
        y="13"
        width="818"
        height="290"
        rx="5"
        fill={xy ? "#080809" : "#413f3e"}
      />
      <rect
        x="14"
        y="14"
        width="94"
        height="94"
        rx="4"
        fill={xy ? "#242426" : "#d8d7d3"}
      />
      <circle cx="61" cy="61" r="42" fill={fill("holes")} />
      <rect
        x="110"
        y="14"
        width="94"
        height="46"
        rx="3"
        fill={xy ? "#242426" : "#d7d6d5"}
      />
      {encoder("VOL", 134, 37, 19, xy ? charcoal : ivory)}
      {!xy && (
        <rect
          x="164"
          y="20"
          width="32"
          height="33"
          rx="6"
          fill={fill("light")}
        />
      )}
      {key(xy ? "PROJECT" : "HELP", 2, 1)}
      {key("TEMPO", 3, 1)}
      <rect x="206" y="14" width="190" height="94" fill="#080b11" />
      <text x="301" y="37" fill={xy ? "#eeeeee" : "#f5a767"} fontSize="14">
        {(title.length > 19 ? title.slice(0, 17) + "…" : title).toUpperCase()}
      </text>
      {xy ? (
        range(8).map((i) => (
          <rect
            key={i}
            x={214 + 22 * i}
            y={45 + ((i * 13) % 30)}
            width="20"
            height={48 - ((i * 13) % 30)}
            fill={opgray[i % 4]}
          />
        ))
      ) : (
        <>
          <path
            d="M211 69 Q226 13 241 69 T271 69 T301 69 T331 69 T361 69 T391 69"
            stroke="#6dd8ff"
            strokeWidth="3"
            fill="none"
          />
          <path
            d="M211 77 Q241 42 271 77 T331 77 T391 77"
            stroke="#ffb068"
            strokeWidth="2"
            fill="none"
          />
        </>
      )}
      {range(4).map((i) => (
        <g key={i}>
          <rect
            x={398 + i * 96}
            y="14"
            width="94"
            height="94"
            rx="3"
            fill={xy ? "#252527" : "#d9d7d3"}
          />
          {encoder(
            "K" + (1 + i),
            445 + i * 96,
            61,
            33,
            (xy ? opgray : knobColor)[i],
          )}
        </g>
      ))}
      {key(xy ? "SAMPLE" : "INPUT", 16, 0)}
      {key(xy ? "COM" : "OUTPUT", 16, 1)}
      {(xy
        ? ["INSTRUMENT", "AUXILIARY", "ARRANGE", "MIX"]
        : ["SYNTH", "DRUM", "TAPE", "MIXER"]
      ).map((k, i) => key(k, i, 2))}
      {range(4).map((i) =>
        key((xy ? "M" : "T") + (i + 1), 4 + i, 2, String(i + 1)),
      )}
      {range(8).map((i) =>
        key((xy ? "T" : "N") + (i + 1), 8 + i, 2, String(i + 1)),
      )}
      {key(xy ? "PLAYER" : "SEQ", 16, 2)}
      {xy ? (
        <>
          {range(16).map((i) => key("S" + (i + 1), i, 3, String(i + 1)))}
          {key("BAR", 16, 3)}
        </>
      ) : (
        ["LIFT", "DROP", "SPLIT"].map((k, i) => key(k, i, 3))
      )}
      {["REC", "PLAY", "STOP"].map((k, i) => key(k, i, 4))}
      {[xy ? "MINUS" : "LEFT", xy ? "PLUS" : "RIGHT", "SHIFT"].map((k, i) =>
        key(k, i, 5),
      )}
      <rect
        x="158"
        y={xy ? 206 : 158}
        width="670"
        height="46"
        fill={xy ? "#2b2b2e" : "#d6d5d2"}
      />
      {[0, 1, 2, 4, 5, 7, 8, 9, 11, 12].map((n, i) =>
        key(
          "Z" + ((i + 1) % 10),
          n + 3.5,
          xy ? 4 : 3,
          xy ? String((i + 1) % 10) : " ",
          1,
          xy ? undefined : "black",
        ),
      )}
      {[...naturals].map((n, i) =>
        key(
          "n" + n,
          i + 3,
          xy ? 5 : 4,
          hits.includes("n" + n) ? n.toUpperCase() : xy ? marks[i] : " ",
          xy ? 1 : 2,
        ),
      )}
      <text
        transform="translate(860 256) rotate(-90)"
        fontSize="21"
        fill={xy ? "#cacbd0" : "#444"}
      >
        {xy ? "OP–XY" : "OP–1"}
      </text>
      <path
        d="M854 112v48m-10-24h20"
        stroke={xy ? "#ccc" : "#444"}
        strokeWidth="2"
      />
      {button(
        "USB",
        838,
        58,
        40,
        37,
        <text x="20" y="23" fontSize="12" fill={xy ? ivory : charcoal}>
          USB
        </text>,
      )}
      {xy &&
        button(
          "BEND",
          16,
          307,
          140,
          12,
          <rect width="140" height="9" rx="4" fill="#4f5057" />,
        )}
    </>
  );
  const square = (
    k: string,
    col: number,
    row: number,
    label: string,
    second = "",
    tint = "#3e434a",
    small = false,
  ) => {
    const h = small ? 22 : 43;
    return button(
      k,
      21 + col * 63,
      290 + row * 63,
      44,
      h,
      <>
        <rect width="44" height={h} rx="4" fill="#0c0e13" />
        <rect x="1.5" y="1" width="41" height={h - 4} rx="3" fill={tint} />
        {second && (
          <rect
            x="2"
            y="21"
            width="40"
            height="18"
            fill={k === "MAIN" ? orange : "#bbbfc2"}
          />
        )}
        <text
          x="22"
          y={second || small ? 14 : 26}
          fill={tint === "#d6d9dc" ? charcoal : "#fcfcfc"}
          fontSize={label.length > 2 ? 9 : 16}
        >
          {label}
        </text>
        {second && (
          <text x="22" y="33" fontSize="8" fill={charcoal}>
            {second}
          </text>
        )}
      </>,
    );
  };
  const ep = ko && (
    <>
      <rect
        x="1"
        y="5"
        width="462"
        height="623"
        rx="6"
        fill={fill("silver")}
        stroke="#fcfcfa"
      />
      <rect x="1" y="5" width="462" height="22" fill="#858991" />
      {["OUT", "IN", "SYNC", "MIDI", "USB", "POWER"].map((v, i) =>
        v === "USB" ? (
          button(
            "USB",
            338,
            5,
            44,
            22,
            <text x="22" y="15" fontSize="11">
              USB
            </text>,
          )
        ) : (
          <text
            key={v}
            x={[42, 126, 184, 227, 362, 423][i]}
            y="20"
            fontSize="10"
          >
            {v}
          </text>
        ),
      )}
      <rect x="2" y="28" width="460" height="119" fill="#bbc0c5" />
      <rect x="316" y="28" width="146" height="119" fill={fill("holes")} />
      <text x="74" y="73" fontSize="30" letterSpacing="-2">
        K.O. II
      </text>
      <text x="85" y="93" fontSize="13" fill="#b33e10">
        EP–133
      </text>
      <text x="99" y="139" fontSize="11">
        128 MB SAMPLER COMPOSER
      </text>
      <rect x="1" y="147" width="462" height="121" fill="#100f12" />
      <path d="M282 147H463V268H123Z" fill="#201e20" />
      {["A", "B", "C", "D"].map((v, i) => (
        <text
          key={i}
          x={41 + i * 27}
          y="176"
          fontSize={18}
          fill={hits.includes(v) ? orange : "#744436"}
        >
          {v}
        </text>
      ))}
      <text x="91" y="223" fill={orange} fontSize={18}>
        ● ♪ ◇ ⌁
      </text>
      <text x="247" y="229" fill="#ff683c" fontSize="68" letterSpacing="4">
        {tempo}
      </text>
      <text x="247" y="249" fill="#ff9978" fontSize="13">
        BPM
      </text>
      {range(2).map((i) =>
        range(8).map((j) => (
          <rect
            key={i + "-" + j}
            x={363 + i * 20}
            y={234 - j * 9}
            width="14"
            height="6"
            fill={j < 5 - i ? "#f9693a" : "#573428"}
          />
        )),
      )}
      {encoder("VOL", 43, 311, 24, "#ccc")}
      {encoder("X", 358, 311, 25, orange)}
      {encoder("Y", 421, 311, 25, charcoal)}
      {["VOL", "X", "Y"].map((t, i) => (
        <text key={t} x={[43, 358, 421][i]} y="284" fontSize="11">
          {t}
        </text>
      ))}
      {square("SOUND", 1, 0, "SOUND", "EDIT", charcoal)}
      {square("MAIN", 2, 0, "MAIN", "COMMIT", charcoal)}
      {square("TEMPO", 3, 0, "TEMPO", "LOOP", charcoal)}
      {square("KEYS", 0, 1, "KEYS", "", charcoal, true)}
      {square("FADER", 0, 1.68, "FADER", "", charcoal, true)}
      {button(
        "SLIDE",
        23,
        428,
        40,
        118,
        <>
          <rect x="17" y="3" width="6" height="111" rx="3" fill="#18181c" />
          <circle
            cx="20"
            cy="45"
            r="13"
            fill={fill("silver")}
            stroke="#22252a"
            strokeWidth="2"
          />
        </>,
      )}
      {square("SHIFT", 0, 4.3, "SHIFT", "", "#555860", true)}
      {["A", "B", "C", "D"].map((k, i) => square(k, 1, i + 1, k))}
      {pads.map((k, i) => (
        <g key={k}>
          <text
            x={169 + (i % 3) * 63}
            y={349 + Math.floor(i / 3) * 63}
            fontSize="8"
            fill="#383a42"
          >
            {parameters[i].toUpperCase()}
          </text>
          {square(
            k,
            2 + (i % 3),
            1 + Math.floor(i / 3),
            k === "ENTER" ? k : k === "DOT" ? "." : k[1],
            "",
            charcoal,
          )}
        </g>
      ))}
      {square("SAMPLE", 5, 1, "SAMPLE", "CHOP", orange)}
      {square("TIMING", 6, 1, "TIMING", "CORRECT", charcoal)}
      {square("FX", 5, 2, "FX", "OUTPUT", charcoal)}
      {square("ERASE", 6, 2, "ERASE", "SYSTEM", "#d6d9dc")}
      {square("MINUS", 5, 3, "−", "", "#d6d9dc")}
      {square("PLUS", 6, 3, "+", "", "#d6d9dc")}
      {square("REC", 5, 4, "RECORD", "", orange)}
      {square("PLAY", 6, 4, "PLAY")}
      {["PADS", "NUM"]
        .filter((k) => hits.includes(k))
        .map((k) => (
          <rect
            key={k}
            className="lit"
            data-control={k}
            x="141"
            y="341"
            width="183"
            height={k === "NUM" ? 193 : 252}
            rx="9"
            fill="none"
            stroke="#00ad86"
            strokeWidth="5"
            strokeDasharray="10 4"
            pointerEvents="none"
          />
        ))}
    </>
  );
  const drawing = (
    <svg
      className={
        id === "deluge"
          ? "deluge-panel"
          : id === "mpc" || id === "digitakt"
            ? "sampler"
            : ko
              ? "ep133"
              : "op"
      }
      viewBox={
        id === "deluge"
          ? "-4 0 828 560"
          : id === "mpc"
            ? "-3 -3 706 594"
            : id === "digitakt"
              ? "-3 -3 606 504"
              : ko
                ? "-3 0 470 634"
                : "-5 -5 893 330"
      }
      role="group"
      aria-label={id + " interactive hardware"}
    >
      <defs>
        {Object.entries({
          brass: ["#ffe6ad", "#91602e"],
          wood: ["#c58755", "#74402c"],
          silver: ["#ececec", "#a9adb2"],
          light: ["#fefdf9", "#c1bdb9"],
          case: ["#343537", "#191a1e"],
          dark: ["#4d4d50", "#17181a"],
          glint: ["#ffffff42", "#00000030"],
        }).map(([k, [a, b]]) => (
          <linearGradient key={k} id={uid + k} x2=".2" y2="1">
            <stop stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
        <pattern
          id={uid + "holes"}
          patternUnits="userSpaceOnUse"
          width={ko ? 10 : 7}
          height={ko ? 10 : 7}
        >
          <circle
            cx={ko ? 5 : 3.5}
            cy={ko ? 5 : 3.5}
            r={ko ? 3.8 : 2.2}
            fill="#08090b"
          />
        </pattern>
      </defs>
      {id === "deluge" ? (
        <DelugePanel {...{ button, fill, hits, tempo, segment, map }} />
      ) : id === "mpc" || id === "digitakt" ? (
        <SamplerPanel
          id={id}
          button={button}
          fill={fill}
          title={title}
          tempo={tempo}
        />
      ) : ko ? (
        ep
      ) : (
        op
      )}
    </svg>
  );
  if (cue === undefined)
    return (
      <div className="control-map" aria-hidden="true">
        {drawing}
      </div>
    );
  return (
    <div className="control-map">
      {drawing}
      {id === "deluge" && (
        <div className="deluge-display">
          <span>Community 1.3.0</span>
          <button
            aria-label="Use seven-segment display"
            aria-pressed={segment}
            onClick={() => screen?.[1](!segment)}
          >
            {segment ? "7-seg" : "OLED"} ⇄
          </button>
        </div>
      )}
      <div className="cue-strip" aria-label="Highlight a gesture">
        {stages.length > 1 && (
          <button
            aria-pressed={phase === -1}
            onClick={() => {
              pick("");
              choose(-1);
            }}
          >
            All
          </button>
        )}
        {cue.split("|").map((g, i) => (
          <button
            key={i}
            aria-label={"Highlight " + cueLabel(id, g)}
            aria-pressed={phase === i || stages.length === 1}
            onClick={() => {
              pick("");
              choose(phase === i ? -1 : i);
            }}
          >
            {cueLabel(id, g)}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        <b>{controlName(id, current)}</b> {explain(id, current)}
      </p>
    </div>
  );
}
