import { delugeControls, delugeNames } from "./delugeControls.ts";
import type { Instrument } from "./session";
import {
  mpcControls,
  digitaktControls,
  samplerLabels,
  modeNames,
} from "./panel.ts";
export const banks: Record<
  Exclude<Instrument, "m8">,
  Record<string, string>
> = {
  deluge: delugeControls,
  mpc: mpcControls,
  digitakt: digitaktControls,
  field: {
    SYNTH:
      "Play pitched sounds. T1 opens the engine, T2 the envelope, T3 effects and T4 modulation.",
    DRUM: "Each keyboard key triggers a kit sound. SHIFT with a number opens the kit browser.",
    TAPE: "Select one of four stereo tracks with T1–T4. Hold SHIFT and press TAPE to browse reels.",
    MIXER:
      "T1 controls track levels, T2 equalization, T3 master effects and T4 the master output.",
    T1: "First key below the screen. Track 1 in Tape, the engine in Synth or Drum, track levels in Mixer.",
    T2: "Track 2 in Tape, the envelope in Synth or Drum, EQ in Mixer.",
    T3: "Track 3 in Tape, effects in Synth or Drum, master effects in Mixer.",
    T4: "Track 4 in Tape, modulation in Synth or Drum, master out in Mixer.",
    TEMPO:
      "Blue sets BPM. Ochre selects sync, gray controls tape speed and orange adjusts the click.",
    OUTPUT:
      "Choose mixdown for a stereo recording. SHIFT + OUTPUT opens COM for file transfer.",
    SHIFT:
      "Hold while pressing another key for its second function. SHIFT + HELP opens the built-in guide.",
    REC: "From Tape, SHIFT + REC arms the recorder. PLAY then gives you a count-in.",
    PLAY: "Runs the tape. SHIFT + PLAY plays in reverse.",
    STOP: "Stops transport. SHIFT + STOP controls tape grid resolution.",
    SEQ: "Toggle the sequencer. Hold SHIFT with SEQ to choose a different one.",
    INPUT:
      "Select a recording source. Gray sets the threshold and orange the gain.",
  },
  xy: {
    INSTRUMENT:
      "The eight track buttons under the encoders choose instruments. SHIFT plus a track opens its presets.",
    AUXILIARY:
      "Switch to the auxiliary bank. Track 1 is Brain, track 2 holds punch-in effects.",
    ARRANGE:
      "Select patterns and build scenes. SHIFT + ARRANGE from Arrange opens song mode.",
    MIX: "M1 holds levels, pan and sends. SHIFT plus a track toggles mute.",
    M1: "First button below the display. Engine in Instrument, new pattern in Arrange. Hold in Project to start fresh.",
    M2: "Envelopes in Instrument, copy pattern in Arrange, save version in Project.",
    M3: "Filter in Instrument, paste pattern in Arrange, rename in Project.",
    M4: "Modulation in Instrument, remove pattern in Arrange, configuration in Project.",
    PROJECT: "Manage projects and versions. SHIFT + PROJECT opens folders.",
    TEMPO:
      "Dark gray sets speed. Mid gray picks groove, light gray adjusts amount, white controls the click.",
    COM: "Open system settings with M1 or transfer files via M4.",
    BAR: "Change track scale, add bars or set step count. Tap to step between bars.",
    SHIFT:
      "Hold to reach alternate functions. With a sequencer step you can add components.",
    REC: "Hold REC and press PLAY to arm live recording. SHIFT + REC can undo one supported edit.",
    PLAYER:
      "Apply performance variations to your notes. SHIFT + PLAYER selects a style.",
    SAMPLE:
      "Record to the selected sampler or take a quick sample from a synth track.",
  },
  ko: {
    MAIN: "Return to the sequencer. Hold MAIN with minus or plus to change scenes. MAIN + Enter opens the song list.",
    SOUND:
      "Assign a sample to a pad. Use X for volume and Y for pitch. SHIFT + SOUND opens editing.",
    TEMPO: "Hold and type the tempo with the number pads.",
    TIMING:
      "Set the interval with X and swing with Y. Minus selects quantized recording, plus selects free timing.",
    A: "Group A holds our kit. In MAIN, SHIFT + A finds an empty pattern for the selected group.",
    B: "Group B holds our bass. In MAIN, SHIFT + B undoes an edit when the umbrella indicator is lit.",
    C: "Group C holds our chord sound and original vocal. Hold C with minus or plus to change its pattern.",
    D: "Group D holds the slices. Keep this group empty until you chop.",
    KEYS: "Play a single sample at different pitches. Hold KEYS with X to set key and Y to set scale.",
    SAMPLE: "Choose mic, line, USB or resample. SHIFT + SAMPLE opens Chop.",
    FADER:
      "Hold with a pad to assign a parameter for the current group. The labels are above the pads.",
    FX: "Choose the shared effect with minus or plus and set the current group’s send with the fader.",
    SHIFT:
      "Hold with another control for a second function. SHIFT + MAIN commits a scene.",
    REC: "While stopped, hold with a pad to place a hit. Tap REC then PLAY for a count-in.",
    PLAY: "Start or pause. In the song editor SHIFT + PLAY starts at the first position.",
    ENTER: "The Enter pad opens the song list when you hold MAIN.",
  },
};
export type DeviceId = keyof typeof banks;
export const knobs = {
  field: ["Blue", "Ochre", "Gray", "Orange"],
  xy: ["Dark gray", "Mid gray", "Light gray", "White"],
  ko: [],
};
const naturals = "fgabcdeFGABCDE";
const sharps = ["F♯", "G♯", "A♯", "C♯", "D♯"];
const xyComponents = [
  "Pulse",
  "Hold",
  "Multiply",
  "Velocity",
  "Ramp up",
  "Ramp down",
  "Random",
  "Portamento",
  "Bend",
  "Tonality",
  "Jump",
  "Skip lock",
  "Skip component",
  "Skip trigger",
];
export const pads = [
  "P7",
  "P8",
  "P9",
  "P4",
  "P5",
  "P6",
  "P1",
  "P2",
  "P3",
  "DOT",
  "P0",
  "ENTER",
];
const parameters = [
  "Level",
  "Pitch",
  "Time",
  "LPF",
  "HPF",
  "FX",
  "Attack",
  "Release",
  "Pan",
  "Tone",
  "Velocity",
  "Mod",
];
const common: Record<string, string> = {
  VOL: "The master knob controls listening volume. Start low before connecting headphones.",
  USB: "Use a data cable for USB audio, MIDI or file transfer. The trainer never connects to your instrument.",
  LEFT: "Rewind on Tape. In Synth or Drum, change keyboard octave.",
  RIGHT: "Fast-forward on Tape. Hold SHIFT to jump along its grid.",
  HELP: "Hold this speech bubble with a key for context. SHIFT + HELP opens the guide.",
  LIFT: "Lift the current take off tape into memory. Drop it back before navigating away.",
  DROP: "Place the lifted audio at the playhead on the selected track. Check the destination first.",
  SPLIT:
    "Divide a take at the playhead. SHIFT + SPLIT joins neighboring takes.",
  STOP: "Stop playback. On XY press again to silence ringing notes.",
  PLAY: "Start playback. On XY press again to restart.",
  X: "Orange encoder. Adjust amplitude in Sound, subdivision in Timing or input level in Sample.",
  Y: "Black encoder. Adjust pitch in Sound, swing in Timing or recording threshold in Sample.",
  SLIDE:
    "Move the vertical fader to change the assigned parameter. Hold a group and move it for project-wide group volume.",
  ERASE:
    "Erase functions depend on context. Use only on a practice copy. SHIFT + ERASE opens System.",
  MINUS: "Go back one step while stopped or move down the current list.",
  PLUS: "Go forward one step while stopped or advance through choices.",
  BEND: "Press the strip on its left or right side to bend pitch down or up.",
  INPUT: "Select the audio source.",
  PADS: "Use the pad you chose for this sound. Locations depend on your sample or scale.",
  NUM: "Choose an unused numbered project slot. Check it for existing work before recording.",
};
const labels: Record<string, string> = {
  PLUS: "+",
  MINUS: "−",
  LEFT: "←",
  RIGHT: "→",
  DOT: ".",
  USB: "USB-C",
  SLIDE: "Fader travel",
  NUM: "Choose 1–9",
  PADS: "Your pad",
  VOL: "Volume",
  BEND: "Pitch bend",
};
export function controlName(id: DeviceId, k: string) {
  if (id === "deluge") return delugeNames[k] ?? k;
  const n = Number(k.slice(1));
  if (id === "mpc" || id === "digitakt") {
    if (id === "mpc" && /^N\d$/.test(k))
      return n ? k[1] + " " + modeNames[n] : "0";
    if (/^P\d/.test(k)) return "Pad " + n;
    if (/^T\d/.test(k)) return String(n);
    return samplerLabels[id][k] || k;
  }
  if (/^K\d$/.test(k)) return knobs[id][n - 1];
  if (/^S\d+$/.test(k)) return "Step " + n;
  if (/^P\d$/.test(k)) return "Pad " + n;
  if (/^Z\d$/.test(k))
    return (id === "xy" ? k[1] + " · " : "") + sharps[(n + 9) % 5];
  if (/^n./.test(k)) return k[1].toUpperCase();
  if (/^N\d$/.test(k)) return "Sound " + n;
  if (/^T\d$/.test(k) && id === "xy") return "Track " + n;
  return labels[k] || k;
}
export function explain(id: DeviceId, k: string) {
  if (banks[id][k]) return banks[id][k];
  const n = Number(k.slice(1)),
    name = controlName(id, k);
  if (k === "PLUS" || k === "MINUS")
    return id === "xy"
      ? "Changes keyboard octave. With BAR, change the number of bars. With a held step, nudge its timing."
      : common[k];
  if (pads.includes(k) && id === "ko")
    return (
      "Trigger the assigned sound or a pitch in Keys. FADER + this pad selects " +
      parameters[pads.indexOf(k)] +
      "."
    );
  if (common[k]) return common[k];
  if (/^K/.test(k))
    return (
      name +
      " encoder, position " +
      n +
      " from the left. Follow the matching color on screen. Its assignment changes with the page."
    );
  if (/^T/.test(k))
    return (
      "Select " +
      name.toLowerCase() +
      " in the current bank. In Instrument, SHIFT with this button opens presets."
    );
  if (/^S\d/.test(k))
    return (
      "Beat " +
      (Math.floor((n - 1) / 4) + 1) +
      ", subdivision " +
      (((n - 1) % 4) + 1) +
      " at normal scale. Hold this step to inspect notes or turn an encoder to lock a value."
    );
  if (/^Z/.test(k))
    return (
      (id === "xy"
        ? "Numbered accidental for scenes and component values. "
        : "") +
      "Black key in the " +
      (n > 0 && n <= 5 ? "first" : "second") +
      " octave."
    );
  if (/^n/.test(k))
    return (
      (k[1] === name ? "Upper" : "Lower") +
      " " +
      name +
      ". " +
      (id === "xy"
        ? "Step component with SHIFT and a selected step · " +
          xyComponents[naturals.indexOf(k[1])] +
          "."
        : "The octave arrows move the keyboard range. Drum sounds depend on your kit.")
    );
  if (/^N/.test(k))
    return (
      "Preset " +
      n +
      " in Synth or Drum. In Tape, " +
      [
        "set loop in",
        "set loop out",
        "toggle loop",
        "brake",
        "reverse",
        "chop",
        "memo 1",
        "memo 2",
      ][n - 1] +
      "."
    );
  return "";
}
// Vertical bars separate gestures. A plus joins controls pressed together.
// Numeric banks use distinct IDs even where the printed numbers coincide.
export const gestures = (cue: string) =>
  cue.split("|").map((group) => group.split(/[+ ]/));
export const cueLabel = (id: DeviceId, group: string) =>
  group
    .split(/([+ ])/)
    .map((k) => (k === "+" ? " + " : k === " " ? "  " : controlName(id, k)))
    .join("");
export function hardwareKeys(id: DeviceId) {
  const base = Object.keys(banks[id]);
  if (id === "mpc" || id === "digitakt" || id === "deluge") return base;
  const more =
    id === "ko"
      ? [...pads, "X", "Y", "MINUS", "PLUS", "SLIDE", "ERASE", "PADS", "NUM"]
      : [...naturals]
          .map((n) => "n" + n)
          .concat(
            Array.from({ length: 10 }, (_, i) => "Z" + ((i + 1) % 10)),
            knobs[id].map((_, i) => "K" + (i + 1)),
            Array.from(
              { length: 8 },
              (_, i) => (id === "xy" ? "T" : "N") + (i + 1),
            ),
            id === "xy"
              ? [
                  "PLAY",
                  "STOP",
                  "BEND",
                  "MINUS",
                  "PLUS",
                  ...Array.from({ length: 16 }, (_, i) => "S" + (i + 1)),
                ]
              : ["LEFT", "RIGHT", "LIFT", "DROP", "SPLIT", "HELP"],
          );
  return [...new Set([...base, ...more, "USB", "VOL"])];
}
export { naturals, parameters };
