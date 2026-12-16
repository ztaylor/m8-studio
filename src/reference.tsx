import { StepIndex, SoundGuide } from "./Sessions";
import { catalog } from "./library";
import { useState } from "react";
import { ExternalLink, Search, ChevronRight } from "lucide-react";
import { pageLink, support, changes, chapters, lessons } from "./course";
import { Keys, ViewMap } from "./Device";
import { hex } from "./song";

type Entry = [string, string, string, number];
const buttons: Entry[] = [
  [
    "Move between views",
    "SHIFT + →",
    "Hold SHIFT with a direction. From Song, right enters Chain, up opens Project and down opens Mixer.",
    6,
  ],
  [
    "Insert or confirm",
    "EDIT",
    "On an empty grid cell this recalls the last edited or deleted value.",
    7,
  ],
  [
    "New unused slot",
    "EDIT ×2",
    "In Song, Chain or Phrase I, allocate a chain, phrase or instrument respectively.",
    68,
  ],
  [
    "Small changes",
    "EDIT + ← / →",
    "Move one unit, or one semitone in the note column.",
    7,
  ],
  [
    "Large changes",
    "EDIT + ↑ / ↓",
    "Change by larger amounts. In N this jumps octaves, in an FX command it opens the picker.",
    7,
  ],
  [
    "Clear or cut",
    "EDIT + OPTION",
    "Clears a grid cell or cuts a selection. On an empty note this enters OFF. On a parameter it restores the default.",
    14,
  ],
  [
    "Select a range",
    "SHIFT + OPTION",
    "On a grid, start selection and extend with the arrows. In Mixer and Project this takes a temporary song snapshot.",
    7,
  ],
  [
    "Copy selection",
    "OPTION",
    "In selection mode, copy and exit. In a dialog this generally backs out.",
    7,
  ],
  [
    "Paste",
    "SHIFT + EDIT",
    "Paste at the cursor. In Mixer or Project this recalls a snapshot.",
    39,
  ],
  [
    "Interpolate",
    "SHIFT + EDIT",
    "With a single column range selected in Phrase or Table, interpolate between its ends.",
    15,
  ],
  [
    "Clone a reference",
    "SHIFT + OPTION > EDIT",
    "Keep SHIFT held. Tap OPTION then EDIT on a chain, phrase or instrument number. The copy gets its own number.",
    68,
  ],
  [
    "Deep clone",
    "SHIFT + OPTION > EDIT ×2",
    "In Song, clone a chain and its phrases together. A third EDIT on 6.6.1+ includes instruments.",
    11,
  ],
  [
    "Play current view",
    "PLAY",
    "In Song hear all tracks. In Chain or Phrase hear that chain or phrase. In a file browser preview the file.",
    7,
  ],
  [
    "Play the song",
    "SHIFT + PLAY",
    "From editing views play with the other tracks. In Live this stops a playing or queued track.",
    10,
  ],
  [
    "Preview a sound",
    "EDIT + PLAY",
    "In Instrument preview the selected sound. In Instrument Pool use PLAY while stopped.",
    17,
  ],
  [
    "Mute",
    "OPTION + SHIFT",
    "Release OPTION first to latch. Starting with SHIFT changes the gesture to selection on grids.",
    11,
  ],
  ["Solo", "OPTION + PLAY", "Release OPTION first to latch the solo.", 11],
  [
    "Clear mute and solo",
    "OPTION + SHIFT + PLAY",
    "Hold OPTION and SHIFT, then tap PLAY.",
    11,
  ],
  [
    "Change track",
    "OPTION + ← / →",
    "In Phrase and Chain switch tracks. In Instrument switch instrument slots.",
    13,
  ],
  [
    "Cue row",
    "← + PLAY",
    "In Song cue a whole row. SHIFT with ← enters or exits Live mode.",
    11,
  ],
  [
    "Render a selection",
    "EDIT ×2",
    "First select Song cells while stopped. Double tap EDIT for the selection render options.",
    48,
  ],
  [
    "Capture parameter FX",
    "SHIFT + ←",
    "Return to Phrase from a highlighted instrument parameter. Tap EDIT on a command cell. Since 6.6.1 tapping EDIT on a Mixer or Effect parameter captures its command too.",
    75,
  ],
];
const fx: Entry[] = [
  [
    "ARP",
    "37",
    "Play the root, +3 and +7 semitones in rapid succession. ARP47 gives a major triad.",
    69,
  ],
  [
    "ARC",
    "XY",
    "X chooses arpeggio behavior and Y sets the tick interval.",
    69,
  ],
  [
    "CHA",
    "8F",
    "Phrase probability to the left is 8 out of 15 and the right always passes. In Table both digits apply to the left.",
    69,
  ],
  [
    "DEL",
    "02",
    "Defer this phrase row by two ticks. In a table pause its playhead.",
    69,
  ],
  ["GRV", "01", "Switch this track to groove 01. GGR changes all tracks.", 70],
  [
    "HOP",
    "00",
    "In a phrase jump to the next phrase at row 0. FF stops the track. In a table, 00 loops to the beginning.",
    70,
  ],
  ["INS", "02", "Trigger or change to instrument 02.", 70],
  [
    "KIL",
    "03",
    "Cut after three ticks. Use OFF for an ADSR release instead.",
    70,
  ],
  [
    "RND",
    "XY",
    "Randomize the previous active command. Set a range for each digit. RNL acts on the command to its left.",
    70,
  ],
  [
    "RET",
    "03",
    "Retrigger at three-tick intervals. The first digit controls the volume ramp. With Y zero, X is the wait before a single retrigger.",
    70,
  ],
  [
    "REP",
    "01",
    "Repeat the last FX, adding 1 each step. Stop with REP00 or a different command. RTO sets a stopping value.",
    70,
  ],
  [
    "RMX",
    "XY",
    "Move the playheads of tracks to the left. X selects tracks and Y the phrase position.",
    71,
  ],
  [
    "NTH",
    "XY",
    "Skip events on particular passes. Read the value hint on the M8 to check the loop rule for each side.",
    71,
  ],
  [
    "PSL",
    "06",
    "Slide between pitches over six ticks. PBN bends continuously, with 80–FF for downward bends.",
    71,
  ],
  [
    "PVB",
    "32",
    "Vibrato with speed 3 and depth 2. PVX offers a more extreme range.",
    71,
  ],
  [
    "SCA",
    "XY",
    "X specifies key and Y scale for this track. SCG sets them globally.",
    71,
  ],
  [
    "SNG",
    "01",
    "Jump ahead one playable song row on this track. An invalid destination is ignored.",
    71,
  ],
  ["SED", "10", "Restart the track’s random sequence at a known seed.", 71],
  [
    "TBL",
    "03",
    "Select table 03. THO jumps within a table. TBX adds a parallel table on the track and TBX00 stops it.",
    72,
  ],
  [
    "TIC",
    "03",
    "Three ticks per table row. 00 advances on triggers, FC maps octaves, FD velocity, FE notes and FF runs at 200 Hz.",
    24,
  ],
  [
    "TPO",
    "64",
    "Set tempo to 100 BPM. TSP transposes the project for instruments with transpose enabled.",
    72,
  ],
  [
    "NXT",
    "02",
    "Trigger instrument 02 on the track to the right with the current pitch and velocity. No effect on track 8.",
    72,
  ],
  [
    "OFF",
    "06",
    "Release after six ticks. With an ADSR this starts its release stage.",
    72,
  ],
  [
    "MTT",
    "FF",
    "Move the phrase event one eighth of a tick early. Negative shifts cannot precede the first row. Inactive in tables.",
    72,
  ],
  [
    "EQM / EQI",
    "XX",
    "Select a mix or instrument EQ bank. VMV sets main volume and VT1 through VT8 change track levels.",
    73,
  ],
  [
    "XMT / XMM / XMF / XMW / XMR",
    "XX",
    "Choose ModFX type, depth, frequency, width or reverb send. VMX sets return volume.",
    73,
  ],
  [
    "XDT / XDF / XDW / XDR",
    "XX",
    "Control stereo delay times, feedback, width or reverb send. VDE sets return volume.",
    73,
  ],
  [
    "XRS / XRD / XRM / XRF / XRW / XRZ",
    "XX",
    "Reverb size, decay, modulation depth, frequency, width and freeze. VRE sets return volume.",
    74,
  ],
  [
    "DJC / DJR / DJT",
    "XX",
    "DJ filter cutoff, resonance and type. DJC80 centers the filter.",
    74,
  ],
  [
    "IVO / IMX / IDE / IRV / USB",
    "XX",
    "Line volume and sends, and USB input volume. Dual-mono second input uses IV2, IM2, ID2 and IR2.",
    74,
  ],
  [
    "VOL / PIT / FIN",
    "XX",
    "Relative changes to volume, pitch in semitones or fine tune. Retriggering restores instrument settings.",
    75,
  ],
  [
    "EA1 / AT1 / HO1 / DE1 / ET1",
    "XX",
    "Envelope amount, attack, hold, decay and retrigger. Also check slot 2 and LA1, LF1, LT1 for LFO controls. Available commands depend on the instrument.",
    75,
  ],
];
export const reference = [...buttons, ...fx];
export function Sources() {
  return (
    <div className="sources">
      <h3>Dirtywave documentation</h3>
      <p>
        Model:02 · Checked December 14, 2026. The official manual covers 6.5.2.
        The firmware notes cover newer features through 6.6.5. The diagrams are
        teaching examples. Your theme, numbers and labels may vary.
      </p>
      <a href={pageLink(1)} target="_blank" rel="noreferrer">
        Operation manual · April 21, 2026 <ExternalLink />
      </a>
      <a href={changes} target="_blank" rel="noreferrer">
        Firmware changelog <ExternalLink />
      </a>
      <a href={support} target="_blank" rel="noreferrer">
        Official downloads & support <ExternalLink />
      </a>
    </div>
  );
}
function Hex() {
  const [value, setValue] = useState("64");
  const n = parseInt(value || "0", 16);
  return (
    <div className="hex">
      <h3>Read a hexadecimal byte</h3>
      <p>
        Type a value or drag the slider. After 09 comes 0A. After 0F comes 10.
        Each place on the left is worth sixteen.
      </p>
      <div>
        <label>
          Hex
          <input
            aria-label="Hex"
            value={value}
            maxLength={2}
            onChange={(e) =>
              setValue(e.target.value.toUpperCase().replace(/[^0-9A-F]/g, ""))
            }
          />
        </label>
        <span>
          Unsigned<b>{n}</b>
        </span>
        <span>
          Signed<b>{n < 128 ? n : n - 256}</b>
        </span>
        <span>
          Digits
          <b>
            {n >> 4} · {n % 16}
          </b>
        </span>
      </div>
      <input
        aria-label="Decimal"
        type="range"
        min="0"
        max="255"
        value={n}
        onChange={(e) => setValue(hex(+e.target.value))}
      />
      <p>
        Read V as unsigned (00–7F), Chain transpose as signed, and ARP as two
        separate intervals. For a relative change, FF subtracts one. An absolute
        command simply sets the value.
      </p>
    </div>
  );
}
const tabs = [
  "Shortcuts",
  "FX commands",
  "View map",
  "Hex converter",
  "Manual",
  "Lessons",
];
export function Reference({
  open,
  initial,
}: {
  open: (id: number, index?: number) => void;
  initial: number;
}) {
  const [tab, choose] = useState(initial);
  const [query, set] = useState("");
  const items = (tab === 0 ? buttons : fx).filter((row) =>
    row.join(" ").toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <div className="subpage">
      <span className="eyebrow">M8 MODEL:02</span>
      <h1>Reference</h1>
      <SoundGuide c={catalog[0]} open={open} />
      <div className="tabs">
        {tabs.map((v, i) => (
          <button
            key={i}
            aria-selected={tab === i}
            onClick={() => {
              choose(i);
              set("");
            }}
          >
            {v}
          </button>
        ))}
      </div>
      <section className="panel reference">
        {tab < 2 ? (
          <>
            <label className="filter">
              <Search size={18} />
              <input
                type="search"
                value={query}
                placeholder={"Filter " + tabs[tab].toLowerCase()}
                onChange={(e) => set(e.target.value)}
              />
            </label>
            <p className="fine">
              {tab === 0
                ? "Hold the first key while pressing the next. A chevron means tap in sequence while still holding the modifier. ×2 means double tap."
                : "In Phrase or Table hold EDIT and tap ↑ or ↓ on an FX command. Move to the command and release EDIT. XY uses separate digits. XX uses a byte."}
            </p>
            {items.map(([name, code, detail, page]) => (
              <div className="entry" key={name}>
                <div>
                  {tab === 0 ? (
                    <>
                      <b>{name}</b>
                      <Keys value={code} />
                    </>
                  ) : (
                    <code>
                      {name}
                      <span>{code}</span>
                    </code>
                  )}
                  <a href={pageLink(page)} target="_blank" rel="noreferrer">
                    p. {page} ↗
                  </a>
                </div>
                <p>{detail}</p>
              </div>
            ))}
            {!items.length && (
              <p>No matches. Try another command or keyword.</p>
            )}
          </>
        ) : tab === 2 ? (
          <ViewMap view="Song" />
        ) : tab === 3 ? (
          <Hex />
        ) : tab === 5 ? (
          <StepIndex c={catalog[0]} open={open} />
        ) : (
          <Sources />
        )}
      </section>
      {tab === 4 &&
        chapters.map((ch, i) => (
          <section className="manual-list" key={i}>
            <h3>{ch.title}</h3>
            {lessons.map(
              (l, id) =>
                l.group === i && (
                  <button key={id} onClick={() => open(id)}>
                    {l.title}
                    <small>pp. {l.pages.join(", ")}</small>
                    <ChevronRight size={14} />
                  </button>
                ),
            )}
          </section>
        ))}
    </div>
  );
}
