import { useState } from "react";
import type { Instrument } from "./session";
const banks: Record<Exclude<Instrument, "m8">, Record<string, string>> = {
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
export function Controls({ id, keys }: { id: Instrument; keys: string }) {
  const map = banks[id as keyof typeof banks];
  const hits = keys.split(/[^A-Z0-9]+/);
  const [selected, select] = useState(
    () => hits.find((k) => k in map && k !== "SHIFT") || "",
  );
  return (
    <div className={"control-map " + id}>
      <div>
        {Object.keys(map).map((key) => (
          <button
            key={key}
            className={hits.includes(key) ? "lit" : ""}
            onClick={() => select(key)}
            aria-pressed={key === selected}
          >
            {key}
          </button>
        ))}
      </div>
      <p>
        {selected ? (
          <>
            <b>{selected}</b> {map[selected]}
          </>
        ) : (
          "Select a key to learn its role. The groups show related controls."
        )}
      </p>
    </div>
  );
}
