import type { ReactNode } from "react";
import { modeNames } from "./panel";
import type { Sampler } from "./samplers";
const series = (n: number) => Array.from({ length: n }, (_, i) => i);
export function SamplerPanel({
  id,
  button,
  fill,
  tempo,
  title,
}: {
  id: Sampler;
  button: (
    key: string,
    x: number,
    y: number,
    w: number,
    h: number,
    content: ReactNode,
    r?: number,
  ) => ReactNode;
  fill: (k: string) => string;
  tempo: number;
  title: string;
}) {
  const m = id === "mpc",
    ink = m ? "#272934" : "#e4e4de";
  const label = (
    x: number,
    y: number,
    value: string,
    size = 11,
    color = ink,
  ) => (
    <text x={x} y={y} fontSize={size} fill={color}>
      {value}
    </text>
  );
  function key(
    k: string,
    x: number,
    y: number,
    w: number,
    h: number,
    name = k,
    tint = m ? "#f7f3e8" : "#303033",
    size = 11,
    sub = "",
  ) {
    return button(
      k,
      x,
      y,
      w,
      h,
      <>
        <rect width={w} height={h} rx={m ? 3 : 6} fill="#0a0a0e" />
        <rect
          x="1.6"
          y="1"
          width={w - 3.2}
          height={h - 4}
          rx={m ? 2 : 5}
          fill={tint}
          stroke="#ffffff45"
        />
        <rect
          x="2"
          y="2"
          width={w - 4}
          height={h - 6}
          rx="3"
          fill={fill("glint")}
          opacity=".6"
        />
        {label(
          w / 2,
          h / 2 + size * 0.3 - 1,
          name,
          size,
          k === "FUNC" ? "#171515" : ink,
        )}
        {sub && label(w / 2, m ? -5 : h + 11, sub, 9)}
      </>,
    );
  }
  function knob(k: string, x: number, y: number, size: number, name = k) {
    const r = size / 2;
    return button(
      k,
      x - r,
      y - r,
      size,
      size,
      <>
        <circle cx={r} cy={r + 2} r={r} fill="#07070a" />
        <circle
          cx={r}
          cy={r}
          r={r - 1}
          fill={fill(m ? "light" : "dark")}
          stroke={m ? "#6b6970" : "#77777b"}
          strokeWidth="1.8"
        />
        <path
          d={`M${r} ${r - 4}v-${r - 8}`}
          stroke={ink}
          strokeWidth="3"
          transform={`rotate(${m ? 36 : -31} ${r} ${r})`}
        />
        {label(r, m ? -7 : size + 14, name, 10)}
      </>,
      r,
    );
  }
  const screen = title.toUpperCase().slice(0, 17);
  if (m)
    return (
      <>
        <rect width="700" height="587" y="8" rx="19" fill="#a6a399" />
        <rect
          width="700"
          height="562"
          rx="12"
          fill={fill("light")}
          stroke="#fff"
          strokeWidth="2"
        />
        <path d="M12 571h676" stroke="#343437" strokeWidth="2" />
        {label(61, 34, "AKAI", 28, "#ba2637")}
        {label(229, 30, "MIDI PRODUCTION CENTER", 12)}
        {knob("VOL", 53, 90, 35, "MAIN VOLUME")}
        {knob("GAIN", 53, 155, 35, "REC GAIN")}
        <rect x="110" y="48" width="245" height="88" rx="5" fill="#23222a" />
        <rect x="131" y="60" width="203" height="53" fill="#9ab398" />
        {label(232, 80, screen, 15)}
        {label(232, 99, `01.01.00   ♩ ${tempo}.0`, 13)}
        {series(6).map((i) =>
          key("F" + (i + 1), 130 + 35 * i, 148, 29, 19, "F" + (i + 1)),
        )}
        {series(4).map((i) => (
          <path
            key={i}
            d={`M${398 + i * 69} 39v78`}
            stroke="#302f33"
            strokeWidth="48"
            strokeDasharray="3 9"
          />
        ))}
        <text
          x="528"
          y="156"
          fill={ink}
          fontFamily="Orbitron,sans-serif"
          fontSize="32"
        >
          MPC2000
        </text>
        {label(528, 178, "16 BIT DRUM SAMPLER", 13)}
        {[7, 8, 9, 4, 5, 6, 1, 2, 3].map((n, i) =>
          key(
            "N" + n,
            18 + (i % 3) * 47,
            215 + Math.floor(i / 3) * 36,
            40,
            20,
            String(n),
            undefined,
            13,
            modeNames[n],
          ),
        )}
        {key("SHIFT", 18, 321, 40, 19, "SHIFT", "#b3b2af")}
        {key("N0", 65, 321, 40, 19, "0")}
        {key("ENTER", 112, 321, 40, 19)}
        {key("MAIN", 168, 201, 59, 23, "MAIN")}
        {key("OPEN", 249, 201, 59, 23, "WINDOW")}
        {button(
          "DATA",
          189,
          233,
          97,
          97,
          <>
            <circle
              cx="48"
              cy="49"
              r="47"
              fill="#bbb8aa"
              stroke={ink}
              strokeWidth="2"
            />
            <circle cx="48" cy="49" r="39" fill={fill("light")} stroke="#777" />
            <circle cx="57" cy="28" r="11" fill="#afa999" />
            {label(47, 66, "DATA", 13)}
          </>,
          45,
        )}
        {key("AFTER", 24, 369, 49, 21, "AFTER", undefined, 11, "ASSIGN")}
        {button(
          "SLIDER",
          27,
          398,
          44,
          133,
          <>
            <path d="M22 2v127" stroke={ink} strokeWidth="6" />
            {series(10).map((i) => (
              <path
                key={i}
                d={`M3 ${8 + i * 13}h38`}
                stroke="#353537"
                strokeWidth="1"
              />
            ))}
            <rect
              y="53"
              width="44"
              height="24"
              fill={fill("light")}
              stroke={ink}
            />
            <path d="M0 65h44" stroke={ink} strokeWidth="3" />
          </>,
        )}
        {key("REPEAT", 108, 362, 57, 31, "REPEAT", undefined, 11, "TAP TEMPO")}
        {key("UNDO", 86, 408, 44, 21)}
        {key("ERASE", 138, 408, 44, 21)}
        {button(
          "CUR",
          197,
          356,
          93,
          72,
          <>
            <rect width="93" height="72" rx="6" fill="#595957" />
            <path
              d="M1 3h23v66H1zm68 0h23v66H69zM26 2h41v32H26zm0 34h41v34H26z"
              fill="#e9e5de"
            />
            {label(46, 24, "▲", 16)}
            {label(46, 60, "▼", 16)}
            {label(13, 41, "◀", 16)}
            {label(80, 41, "▶", 16)}
          </>,
        )}
        {["PREV", "STEP", "GOTO", "BACK", "BAR"].map((k, i) =>
          key(
            k,
            86 + 44 * i,
            452,
            40,
            21,
            ["‹", "›", "GO TO", "«", "»"][i],
            undefined,
            i === 2 ? 10 : 15,
            ["STEP", "STEP", "", "BAR", "BAR"][i],
          ),
        )}
        {["REC", "OVER", "STOP", "PLAY", "START"].map((k, i) =>
          key(
            k,
            86 + 44 * i,
            496,
            40,
            34,
            k,
            i < 2 ? "#e96b6b" : undefined,
            11,
            i === 4 ? "PLAY" : "",
          ),
        )}
        <rect x="310" y="361" width="63" height="179" fill="#99989466" />
        {label(342, 383, "A B C D")}
        {label(342, 398, "● · · ·", 13, "#b72131")}
        {["BANK", "FULL", "LEVELS"].map((k, i) =>
          key(k, 316, 410 + 46 * i, 51, 26, ["BANK", "FULL", "16 LVL"][i]),
        )}
        <rect x="383" y="203" width="305" height="337" fill="#726e7044" />
        {label(536, 222, "D R U M S")}
        {series(16).map((i) => {
          const n = i + 1;
          return key(
            "P" + n,
            391 + (i % 4) * 74,
            468 - Math.floor(i / 4) * 78,
            66,
            65,
            "",
            "#79787a",
            11,
            "PAD " + n,
          );
        })}
      </>
    );
  return (
    <>
      <rect width="600" height="494" y="4" rx="8" fill="#08090a" />
      <rect
        width="600"
        height="489"
        rx="7"
        fill="#1c1c1f"
        stroke="#55565c"
        strokeWidth="2"
      />
      {label(440, 43, "Elektron", 26)}
      {knob("VOL", 47, 82, 41, "MASTER")}
      {knob("LEVEL", 47, 154, 41, "LEVEL/DATA")}
      <rect x="98" y="53" width="191" height="123" rx="4" fill="#08090c" />
      <g fill="#f9cf58">
        {label(192, 78, `A01       ♩${tempo}.0`, 15, "#f9cf58")}
        {label(192, 100, screen, 14, "#f9cf58")}
        <path d="M111 134h164" stroke="#f9cf58" />
        {series(40).map((i) => {
          const h = 4 + Math.abs(38 * Math.sin(i * 1.3) * (1 - i / 41));
          return (
            <rect
              key={i}
              x={112 + i * 4}
              y={134 - h / 2}
              width="3"
              height={h}
            />
          );
        })}
      </g>
      {label(149, 198, "Digitakt", 19)}
      {Array.from("ABCDEFGH", (k, i) =>
        knob(k, 337 + (i % 4) * 73, 80 + Math.floor(i / 4) * 73, 43),
      )}
      {["TRIG", "SRC", "FLTR", "AMP", "LFO"].map((k, i) =>
        key(
          k,
          311 + i * 51,
          210,
          45,
          34,
          k,
          undefined,
          12,
          ["Quantize", "Assign", "Delay", "Reverb", "Master"][i],
        ),
      )}
      {["SONG", "SET", "SAMPLE", "TEMPO"].map((k, i) =>
        key(
          k,
          93 + i * 54,
          239,
          43,
          33,
          ["•••", "⚙", "╫╫", "♩"][i],
          undefined,
          18,
          ["Imp/Exp", "Save", "Direct", "Tap"][i],
        ),
      )}
      {key("FUNC", 20, 239, 55, 33, "FUNC", "#ff8320", 14)}
      {key("TRK", 20, 287, 55, 34, "TRK", undefined, 14, "Chromatic")}
      {["REC", "PLAY", "STOP"].map((k, i) =>
        key(
          k,
          93 + i * 70,
          287,
          60,
          34,
          ["●", "▶", "■"][i],
          undefined,
          19,
          ["Copy", "Clear", "Paste"][i],
        ),
      )}
      {key("YES", 311, 264, 45, 32, "YES", undefined, 13, "Save")}
      {key("NO", 311, 311, 45, 32, "NO", undefined, 13, "Reload")}
      {key("UP", 419, 264, 40, 32, "▲", undefined, 17)}
      {["LEFT", "DOWN", "RIGHT"].map((k, i) =>
        key(k, 373 + i * 46, 311, 40, 32, ["◀", "▼", "▶"][i], undefined, 16),
      )}
      {label(544, 294, "● ○ ○ ○", 13)}
      {key("PAGE", 518, 311, 52, 32, "PAGE", undefined, 12, "Fill/Scale")}
      {key("PTN", 20, 362, 55, 46, "PTN", undefined, 14, "Metronome")}
      {key("BANK", 20, 425, 55, 46, "BANK", undefined, 14, "Mute")}
      {series(16).map((i) =>
        key(
          "T" + (i + 1),
          94 + (i % 8) * 61,
          362 + Math.floor(i / 8) * 63,
          53,
          46,
          String(i + 1),
          i % 4 === 0 ? "#565658" : undefined,
          20,
          i < 8
            ? ["KICK", "SNARE", "TOM", "CLAP", "COWBELL", "CH", "OH", "CYMBAL"][
                i
              ]
            : "MIDI " + String.fromCharCode(57 + i),
        ),
      )}
    </>
  );
}
