import type { ReactNode } from "react";
import { padShortcuts } from "./delugeControls";
import { neonDrums, neonRoll } from "./neon";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
type Props = {
  button: (
    k: string,
    x: number,
    y: number,
    w: number,
    h: number,
    children: ReactNode,
    r?: number,
  ) => ReactNode;
  fill: (k: string) => string;
  hits: string[];
  map?: { part: string; bar: number };
  segment: boolean;
  tempo: number;
};
export function DelugePanel({
  button,
  fill,
  hits,
  segment,
  tempo,
  map,
}: Props) {
  const text = (
    x: number,
    y: number,
    s: string,
    size = 10,
    color = "#e1e2ec",
  ) => (
    <text x={x} y={y} style={{ fontSize: size }} fill={color}>
      {s}
    </text>
  );
  function dial(k: string, x: number, y: number, gold = false, r = 22) {
    const d = r * 2 + 8;
    return button(
      k,
      x - d / 2,
      y - d / 2,
      d,
      d,
      <g transform={"translate(" + d / 2 + " " + d / 2 + ")"}>
        <circle cy="3" r={r + 2} fill="#09080d" />
        <circle
          r={r}
          fill={gold ? fill("brass") : fill("dark")}
          stroke={gold ? "#fce0ac" : "#8e92a0"}
          strokeWidth="1.5"
        />
        <circle r={r - 3} fill={gold ? "#e3ad5c20" : "#060615ac"} />
        <path
          d={"M0 0V-" + r + "L" + r * 0.74 + " " + r * 0.55 + "Z"}
          fill="#fff"
          opacity=".09"
        />
        <path
          d={
            "M-" + r * 0.56 + " -" + r * 0.74 + "L-" + r * 0.32 + " -" + r * 0.4
          }
          stroke={gold ? "#744825" : "#969aaa"}
          strokeWidth="2.5"
        />
      </g>,
      r + 4,
    );
  }
  function key(
    k: string,
    x: number,
    y: number,
    name: string,
    small = "",
    dark = false,
  ) {
    return (
      <g key={k}>
        {button(
          k,
          x - 12,
          y - 12,
          24,
          24,
          <>
            <circle cx="12" cy="13" r="9.8" fill="#11111b" />
            <circle
              cx="12"
              cy="12"
              r="9.1"
              fill={
                k === "CLIP"
                  ? "#89baff"
                  : k === "KIT"
                    ? "#ffe18d"
                    : fill("silver")
              }
            />
          </>,
          12,
        )}
        <text
          x={x + 14}
          y={y + (small ? 0 : 3)}
          style={{ fontSize: 10, textAnchor: "start" }}
          fill={dark ? "#191923" : "#edecf6"}
        >
          {name}
        </text>
        {small && (
          <text
            x={x + 14}
            y={y + 10}
            style={{ fontSize: 8, textAnchor: "start" }}
            fill={dark ? "#191923" : "#bfc0d5"}
          >
            {small}
          </text>
        )}
      </g>
    );
  }
  const pad = (x: number, y: number, color: string) => (
    <rect
      x={x}
      y={y}
      width="27"
      height="27"
      rx="3"
      fill={color}
      stroke="#090910"
      strokeWidth={1.1}
    />
  );
  const rowColors = [
    "#fa797b",
    "#ffa565",
    "#f1e377",
    "#84e7b1",
    "#59d8d7",
    "#5cabf7",
    "#b99cfe",
    "#e18bd8",
  ];
  const shortcut = Object.entries(padShortcuts);
  const selected = shortcut.filter(([k]) => hits.includes(k));
  const notes = map ? neonRoll(map.part, map.bar).reverse() : null;
  const pattern = [
    ...neonDrums,
    [1, 4, 7, 9, 12, 15],
    [1, 9],
    [1, 7],
    [4, 11],
    [7, 13],
  ];
  return (
    <>
      <rect
        width="820"
        y="14"
        height="536"
        rx="11"
        fill={fill("case")}
        stroke="#080713"
        strokeWidth="4"
      />
      {[0, 796].map((x) => (
        <g key={x}>
          <rect
            x={x}
            y="6"
            width="24"
            height="550"
            rx="4"
            fill={fill("wood")}
          />
          {[4, 9, 13, 20].map((v) => (
            <path
              key={v}
              d={"M" + (x + v) + " 9q-3 97 0 256t0 288"}
              fill="none"
              stroke="#532f1d66"
            />
          ))}
        </g>
      ))}
      {[36, 784].map((x) =>
        [33, 532].map((y) => (
          <circle
            key={x + y}
            cx={x}
            cy={y}
            r={4}
            fill="#a8a7ad"
            stroke="#111"
            strokeWidth="2"
          />
        )),
      )}
      {text(
        411,
        34,
        "USB     CLK IN     1  ·  2  GATE OUT  3  ·  4     CV 1  2      MIDI IN  OUT      L / MONO   R      PHONES      LINE IN      MIC",
        10,
      )}
      {text(72, 77, "SYNTHSTROM", 9)}
      {text(408, 78, "deluge", 36, "#fafafa")}
      <path d="M121 108H319L359 95H510V204H363V149H121Z" fill="#d7d9e0" />
      {dial("H", 134, 84)}
      {text(169, 87, "◀ ▶", 10)}
      {dial("V", 60, 171)}
      {text(96, 175, "▼ ▲", 10)}
      {dial("UP", 281, 77, true)}
      {dial("DOWN", 205, 175, true)}
      {[0, 1].map((i) =>
        range(4).map((j) => (
          <rect
            key={i * 4 + j}
            x={i ? 168 : 244}
            y={(i ? 151 : 53) + j * 12}
            width="7"
            height="9"
            fill={j >= 1 ? "#ffb353" : "#8d8488"}
          />
        )),
      )}
      {["MIX", "FILTER", "ENV", "DELAY", "SPACE", "MOD", "STUT", "CUSTOM"].map(
        (k, i) => {
          const x = 135 + i * 29.5;
          return (
            <g key={k}>
              {text(
                x,
                118,
                [
                  "LEVEL",
                  "CUTOFF",
                  "ATTACK",
                  "DELAY",
                  "DUCK",
                  "MOD",
                  "STUT",
                  "CUST",
                ][i],
                7,
                "#181923",
              )}
              {button(
                k,
                x - 10.5,
                119,
                21,
                21,
                <circle
                  cx="10.5"
                  cy="10.5"
                  r="8"
                  fill={i === 1 ? "#ffbd68" : "#b8bbca"}
                  stroke="#777c8a"
                />,
                11,
              )}
              {text(
                x,
                146,
                ["PAN", "RES", "REL", "AMT", "VERB", "DEPTH", "1", "2/3"][i],
                7,
                "#181923",
              )}
            </g>
          );
        },
      )}
      {key("ALL", 249, 173, "AFFECT", "ENTIRE")}
      {key("SONG", 308, 163, "SONG")}
      {key("CLIP", 308, 192, "CLIP")}
      {dial("SELECT", 374, 123, false, 20)}
      {text(383, 158, "SELECT", 9, "#26263d")}
      <rect x="404" y="97" width="101" height="36" fill="#080c14" rx="2" />
      {segment ? (
        text(455, 125, String(tempo).padStart(4, " "), 28, "#ff5c4f")
      ) : (
        <>
          {text(
            454,
            111,
            map ? map.part.toUpperCase() + " " + (map.bar + 1) : "NEON TIDE",
            12,
            "#ebfeff",
          )}
          {text(454, 126, tempo + " BPM", 10, "#b9ddff")}
        </>
      )}
      {["SYNTH", "KIT", "MIDI", "CV"].map((k, i) => (
        <g key={k}>
          {key(k, 412 + i * 28, 150, "", "", true)}
          {text(412 + i * 28, 168, k, 8, "#10111c")}
        </g>
      ))}
      {key("KEYS", 370, 188, "▥", "", true)}
      {key("SCALE", 420, 188, "SCALE", "", true)}
      {key("CROSS", 474, 188, "X", "SCR", true)}
      {key("BACK", 535, 97, "BACK", "UNDO")}
      {key("LOAD", 535, 128, "LOAD", "NEW")}
      {key("SAVE", 535, 159, "SAVE", "DELETE")}
      {key("LEARN", 535, 190, "LEARN", "INPUT")}
      {dial("TEMPO", 630, 79)}
      {text(676, 79, "TEMPO")}
      {text(676, 91, "SWING", 8)}
      {dial("VOL", 730, 79, true)}
      {text(774, 78, "OUT", 9)}
      {key("TAP", 630, 128, "TAP", "TEMPO")}
      {key("SYNC", 630, 159, "SYNC", "SCALING")}
      {key("TRIP", 630, 190, "TRIPLETS")}
      {key("PLAY", 726, 128, "PLAY")}
      {key("REC", 726, 159, "REC", "RESAMPLE")}
      {key("SHIFT", 726, 190, "SHIFT")}
      {button(
        "GRID",
        39,
        221,
        640,
        320,
        <>
          {range(8).map((i) =>
            range(16).map((j) => {
              const label = shortcut.find(
                ([, [, x, y]]) => x === j + 1 && y === i + 1,
              )?.[1][0];
              const value = notes
                ? (notes[i]?.cells[j] ?? 0)
                : !hits.length && pattern[i].includes(j + 1)
                  ? 2
                  : 0;
              return (
                <g
                  key={i * 16 + j}
                  transform={"translate(" + j * 40 + " " + (7 - i) * 40 + ")"}
                >
                  {pad(
                    6,
                    3,
                    value && !selected.length
                      ? rowColors[i] + (value === 1 ? "77" : "ff")
                      : selected.length || notes
                        ? j % 4 === 0
                          ? "#646b7d"
                          : "#424551"
                        : j % 4 === 0
                          ? "#daddeb"
                          : "#acb0c1",
                  )}
                  {label &&
                    text(20, 38, label.toUpperCase().slice(0, 8), 7, "#dbdbea")}
                </g>
              );
            }),
          )}
        </>,
      )}
      {selected.map(([key, [, x, y]]) =>
        button(
          key,
          42 + (x - 1) * 40,
          221 + (8 - y) * 40,
          33,
          33,
          pad(3, 3, "#d1fff1"),
        ),
      )}
      {["MUTE", "AUD"].map((k, c) => (
        <g key={k}>
          {button(
            k,
            692 + 41 * c,
            221,
            40,
            315,
            <>
              {range(8).map((i) => (
                <g key={i}>
                  {pad(6, 3 + i * 40, c ? rowColors[7 - i] : "#64dc9e")}
                </g>
              ))}
            </>,
          )}
          {text(712 + c * 41, 542, c ? "AUDITION" : "MUTE", 8)}
        </g>
      ))}
    </>
  );
}
