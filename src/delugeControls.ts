// Pad coordinates start at the lower left of the 16 × 8 editing grid.
export const padShortcuts: Record<string, [string, number, number]> = {
  WAVE: ["Waveform", 1, 8],
  BROWSE: ["Browse", 1, 6],
  REVERSE: ["Reverse", 1, 2],
  SPEED: ["Speed", 1, 3],
  OSC: ["Osc 1 type", 3, 3],
  OSC2: ["Osc 2 type", 4, 3],
  OSCVOL: ["Osc 2 level", 4, 1],
  TUNE: ["Osc 2 transpose", 4, 2],
  NOISE: ["Noise", 3, 8],
  DIRECTION: ["Direction", 5, 8],
  ENGINE: ["Synth mode", 7, 5],
  SAT: ["Saturation", 7, 8],
  UNISON: ["Unison", 8, 5],
  DETUNE: ["Detune", 8, 4],
  POLY: ["Polyphony", 8, 2],
  LPF: ["LPF frequency", 9, 8],
  RES: ["LPF resonance", 9, 7],
  ATTACK: ["Env 1 attack", 9, 4],
  RELEASE: ["Env 1 release", 9, 1],
  SEND: ["Sidechain send", 11, 6],
  DUCK: ["Volume ducking", 11, 3],
  ARP: ["Arp mode", 12, 5],
  RATE: ["Arp rate", 12, 1],
  NAME: ["Name", 12, 6],
  LFO: ["LFO 1 shape", 13, 3],
  FX: ["Mod FX type", 13, 4],
  SOURCE: ["LFO 1 source", 15, 6],
  ENV2: ["Env 2 source", 16, 7],
  VELOCITY: ["Velocity", 16, 2],
  RANDOM: ["Random", 16, 3],
  INTERP: ["Interpolation", 1, 7],
};
export const delugeNames: Record<string, string> = {
  H: "Horizontal ◀▶",
  V: "Vertical ▼▲",
  UP: "Upper gold",
  DOWN: "Lower gold",
  SELECT: "Select",
  TEMPO: "Tempo",
  VOL: "Output level",
  MIX: "Level / pan",
  FILTER: "Cutoff / res",
  ENV: "Attack / release",
  DELAY: "Delay",
  SPACE: "Sidechain / reverb",
  MOD: "Mod FX",
  STUT: "Stutter",
  CUSTOM: "Custom",
  ALL: "Affect entire",
  KEYS: "Keyboard",
  CROSS: "Cross screen",
  TAP: "Tap tempo",
  SYNC: "Sync scaling",
  TRIP: "Triplets",
  REC: "Record",
  GRID: "Grid",
  MUTE: "Mute / launch",
  AUD: "Audition / section",
  BACK: "Back",
  LEARN: "Learn / input",
  ...Object.fromEntries(
    Object.entries(padShortcuts).map(([key, [name]]) => [key, name]),
  ),
};
export const delugeControls: Record<string, string> = {
  H: "Turn to scroll in time. Press to check zoom. Press and turn to zoom, or hold SHIFT and turn to change clip length.",
  V: "Turn to see higher or lower rows. Press and turn in a melodic clip for octaves. In Session that gesture transposes all scale clips.",
  UP: "Upper gold follows the top label of the selected parameter pair. Hold the pair button to check its assignment.",
  DOWN: "Lower gold follows the bottom label. With a kit, check whether Affect Entire is lit before changing anything.",
  VOL: "Analog listening level for headphones and outputs. This won’t set the level of your exported file.",
  TEMPO:
    "Press to check BPM. Turn for tempo. SHIFT and turn for swing. External clock overrides local tempo.",
  SELECT:
    "Turn to browse, press to enter. With a held note, press to open its editor. With no pad held in Session it opens the Song menu.",
  MIX: "Upper gold controls level and lower gold controls pan. Balance by turning the loudest part down first.",
  FILTER:
    "Upper gold adjusts cutoff. Push it to switch filter or EQ. Lower gold sets resonance in filter mode.",
  ENV: "Upper gold changes the attack. Lower gold changes release. Test both against a short note and a long one.",
  DELAY:
    "Upper gold sets delay time. Lower gold changes the amount. Try an echo in a gap in the melody.",
  SPACE:
    "Use the lower knob to send to reverb. The upper knob controls sidechain ducking on a synth.",
  MOD: "Rate and depth of modulation. Check the active effect before turning either knob.",
  STUT: "Hold upper gold to stutter. The lower knob’s assignment depends on the patch.",
  CUSTOM:
    "Two assignable destinations. Hold this button to check the preset before turning a knob.",
  ALL: "Select the entire kit in a Kit clip or master processing in Song views. Check its light before editing.",
  KEYS: "In a clip, open the keyboard. In Session or Arranger this opens Performance View.",
  CROSS:
    "Repeat edits across screens at the current zoom. In Arranger, toggle following playback.",
  TAP: "Tap to set tempo. SHIFT + Tap Tempo toggles the metronome.",
  SYNC: "Can act as a held fill switch when configured in Community Features. On a held note it cycles the fill condition.",
  TRIP: "Toggle triplet subdivisions. Return to straight time to use the sixteen-column maps.",
  REC: "Tap to enable recording. Holding Record with Play captures the output. Check playback and record lights first.",
  GRID: "In a clip, time runs left to right. In Session Rows, each strip is a clip. In Arranger, each strip is an instrument track.",
  AUD: "The outer column plays notes or drums in clips. In Session Rows, matching colors launch as sections.",
  MUTE: "The inner sidebar mutes individual rows in clips or queues clips in Session Rows.",
  BACK: "Back out one menu or hold to exit. Outside menus, tap to undo a supported edit. SHIFT + Back redoes it.",
  LEARN:
    "Assign an external MIDI control or choose an audio source with a clip. Hold with Horizontal to copy visible notes.",
  SYNTH:
    "Switch to a synth on an empty instrument clip. SHIFT + Synth initializes a sound. Load + Synth browses presets.",
  KIT: "A kit gives each drum its own row. Load + Kit opens the browser. SHIFT + Kit starts a fresh kit.",
  MIDI: "Sequence an external instrument. In a horizontal menu, the four instrument buttons select fields.",
  CV: "Drive external modular gear. Check pitch and gate settings for the receiving instrument before connecting.",
  SCALE:
    "Toggle scale mode. Hold to read the root and scale. SHIFT + Scale cycles the active scales in 1.3.",
  SONG: "Return from a clip to Song. Press again to alternate Session and Arranger. Hold and turn Select in Session for Rows or Grid.",
  CLIP: "Return to the last clip from Session. In a clip, press again for Automation View.",
  SHIFT:
    "Hold with a labeled grid shortcut or control for its secondary function. SHIFT + Select opens settings.",
  LOAD: "Load a saved song. SHIFT + Load starts fresh, so save first. Hold Load with Synth or Kit to browse presets.",
  SAVE: "Save the song to an unused name. Hold with Synth or Kit for a separate preset, or with Record to export.",
  PLAY: "Start or stop playback. Check the active view first. Session loops clips while Arranger follows a timeline.",
  ...Object.fromEntries(
    Object.entries(padShortcuts).map(([key, [name, x, y]]) => [
      key,
      name +
        " is at column " +
        x +
        ", row " +
        y +
        " counting up from the bottom. Its action depends on the view and the buttons held.",
    ]),
  ),
};
