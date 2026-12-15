import type { Sampler } from "./samplers";
export const samplerLabels: Record<Sampler, Record<string, string>> = {
  mpc: {
    MAIN: "Main Screen",
    OPEN: "Open Window",
    DATA: "Data",
    CUR: "Cursor",
    GAIN: "Rec Gain",
    START: "Play Start",
    REPEAT: "Note Repeat",
    OVER: "Over Dub",
    FULL: "Full Level",
    LEVELS: "16 Levels",
    BANK: "Pad Bank",
    GOTO: "Go To",
    SLIDER: "Variation",
    STEP: "Step ›",
    BAR: "Bar »",
    PREV: "‹ Step",
    BACK: "« Bar",
    UNDO: "Undo Seq",
    VOL: "Volume",
  },
  digitakt: {
    LEVEL: "Level/Data",
    SAMPLE: "Sampling",
    SET: "Settings",
    VOL: "Volume",
    UP: "Up",
    DOWN: "Down",
    LEFT: "Left",
    RIGHT: "Right",
  },
};
export const modeNames = [
  "",
  "Song",
  "Punch",
  "Disk",
  "Sample",
  "Trim",
  "Program",
  "Mixer",
  "Other",
  "MIDI/Sync",
];
const numbered = (
  prefix: string,
  n: number,
  describe: (v: number) => string,
  start = 1,
) =>
  Object.fromEntries(
    Array.from({ length: n }, (_, i) => [
      prefix + (i + start),
      describe(i + start),
    ]),
  );
export const mpcControls = {
  VOL: "Main Volume sets the phones and stereo output level. Check your recorder after changing it.",
  GAIN: "Record Gain sets the analog sampling level. Check the loudest hit on the input meter.",
  ...numbered(
    "F",
    6,
    (n) =>
      "Soft key " +
      n +
      " follows the label directly above it on the LCD. Its job changes with the page.",
  ),
  ...numbered(
    "N",
    10,
    (n) =>
      n
        ? "Type " +
          n +
          " in a value field. Hold SHIFT and press it for " +
          modeNames[n] +
          "."
        : "Type zero. Skip the decimal point when entering a tempo.",
    0,
  ),
  SHIFT:
    "Hold while pressing a number for a mode. With DATA it sets LCD contrast.",
  ENTER: "Confirm a number or finish a name before leaving the field.",
  MAIN: "Return to the sequence and track page. Start here to record, choose timing or open Step Edit.",
  OPEN: "Open details for the highlighted field, for example copying a sequence from Sq.",
  DATA: "Change the highlighted value. Turn the outer DIGIT ring to select a digit in longer numbers.",
  CUR: "Move the dark highlight between fields. Left and right also move through a name.",
  AFTER:
    "SHIFT opens slider assignment. Turn AFTER on to vary existing notes as they play.",
  SLIDER:
    "Note Variation changes one parameter of the assigned note. Check its range before recording.",
  REPEAT:
    "Hold and press a pad during playback to repeat at the Timing interval. Tap to find a tempo.",
  UNDO: "Undo Seq can compare your last sequence take immediately after stopping. It cannot recover a trimmed sound.",
  ERASE:
    "Stopped, open an erase dialog. During overdub, hold with a pad to remove that note as it passes.",
  PREV: "Move back one Timing unit. Hold GO TO for the previous event.",
  STEP: "Move forward one Timing unit. With Timing off a single move is one clock.",
  GOTO: "Recall a stored location by number. F5 stores a location in this window.",
  BACK: "Move back a bar.",
  BAR: "Advance a bar.",
  REC: "With Play Start, record from the beginning, replacing existing material on this track. Use a blank track.",
  OVER: "With Play Start, add to a take without replacing it. Watch for the red light on the next lap.",
  STOP: "Stop the sequence. Decide on Undo before leaving this page.",
  PLAY: "Play from Now, including a position you located by hand.",
  START: "Restart from the beginning of the sequence or song.",
  BANK: "Switch the sixteen pads among four banks. Check the A–D lights before assigning sounds.",
  FULL: "Force full velocity. Turn it off for finger dynamics.",
  LEVELS:
    "Spread one note across all sixteen pads. Try velocity or NOTE VAR tuning.",
  ...numbered(
    "P",
    16,
    (n) =>
      "Pad " +
      n +
      " in the active bank. " +
      ([
        "Velvet Line uses A01 for kick.",
        "Velvet Line uses A02 for snare.",
        "Velvet Line uses A03 for hats.",
        "A04 holds the bass sample.",
        "A05 plays Am.",
        "A06 plays F.",
        "A07 plays Dm.",
        "A08 plays Em.",
        "A09 holds the A lead.",
      ][n - 1] ?? "Try a second kit sound here.") +
      " With 16 Levels on, all pads control one sound.",
  ),
};
export const digitaktControls = {
  VOL: "Main volume for headphones and main outs. Set the capture level separately at the recorder.",
  LEVEL:
    "Track level on a parameter page. Scroll lists inside menus. FUNC opens Sound Browser.",
  SONG: "Three dots open Song mode. FUNC opens Import/Export.",
  SET: "Gear opens Settings. FUNC with this key saves the project.",
  SAMPLE:
    "Open the sampler to choose inputs, monitor and set the threshold. FUNC starts direct sampling.",
  TEMPO: "Set BPM and swing. Tap with FUNC to estimate tempo.",
  FUNC: "Hold to reach the second legend beneath a key. FUNC with a trig can place a lock trig in Grid mode.",
  TRK: "Hold with a numbered trig to select a track. FUNC + TRK toggles chromatic play, long press for keyboard setup.",
  REC: "Toggle Grid Recording. Hold with PLAY to record live. FUNC + REC copies in the current context.",
  PLAY: "Start playback or pause. FUNC + PLAY clears the current selection in context.",
  STOP: "Stop. Press twice to cut ringing effects. FUNC + STOP pastes in the current context.",
  TRIG: "Set default note, velocity, length and probability. Hold a step for a local change. FUNC opens Quantize.",
  SRC: "Playback machine and sample controls. FUNC opens machine selection.",
  FLTR: "Filter envelope and multimode filter. Press again for the base-width filter. FUNC opens Delay.",
  AMP: "Amplitude envelope, sends, pan and level. FUNC opens Reverb.",
  LFO: "Switch between two modulation pages. FUNC opens Master pages.",
  YES: "Confirm or enter. FUNC + YES temporarily saves this pattern while outside recording.",
  NO: "Back out of a menu. FUNC + NO reloads the temporary pattern while outside recording.",
  UP: "Move up a menu, change keyboard octave or open retrig with a held step.",
  DOWN: "Move down. Hold a step with this arrow for retrig settings.",
  LEFT: "Navigate left or move a held trig earlier.",
  RIGHT: "Navigate right or move a held trig later.",
  PAGE: "Cycle through sixteen-step pages. FUNC + PAGE opens Scale. Outside recording, PAGE can trigger fills.",
  PTN: "Hold with a trig for a pattern. FUNC opens metronome settings.",
  BANK: "Press BANK, then 9–16 for A–H and 1–16 for the pattern. FUNC + BANK enters mute mode. Check global versus pattern color.",
  ...Object.fromEntries(
    Array.from("ABCDEFGH", (k, i) => [
      k,
      "Encoder " +
        k +
        " · " +
        (i < 4 ? "upper" : "lower") +
        " row, column " +
        (1 + (i % 4)) +
        ". Follow its screen position. Hold a step and turn to lock a value.",
    ]),
  ),
  ...numbered(
    "T",
    16,
    (n) =>
      "Step " +
      n +
      " in Grid Recording. TRK + " +
      n +
      " selects " +
      (n <= 8
        ? "mono audio track " + n
        : "MIDI track " + String.fromCharCode(n + 55)) +
      ". PTN + " +
      n +
      " selects this pattern in the bank.",
  ),
};
