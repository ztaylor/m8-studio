import { manual } from "./course.ts";
import { factoryLibrary, neonPresets } from "./neon.ts";
import { manuals } from "./samplers.ts";
import { fieldManual, type Instrument, type Setup } from "./session.ts";

type SoundPart = {
  part: string;
  step: string;
  tracks: number[];
  bank: string;
  preset: string;
  listen: string;
};

type Guide = {
  title: string;
  intro: string;
  note: string;
  links: [string, string][];
  parts: SoundPart[];
};

export const soundGuides: Record<Instrument, Guide> = {
  field: {
    title: "Factory presets",
    intro:
      "Save any favorite edits first. Press Synth or Drum, hold Shift and press a sound slot. Turn blue for the engine and ochre for the preset. Press the slot again to load it.",
    note: "T1–T4 here are tape destinations. Synth and Drum each have their own set of sound slots. You can record any slot to any tape track. If a name differs, try two sounds at the same volume against the loop before recording.",
    links: [
      ["Field guide", fieldManual + 9],
      ["Drum browser", fieldManual + 35],
      [
        "Preset list",
        "https://gist.github.com/dlarsen5/34320172ae5f5d76b0465b16a2d43b6b",
      ],
    ],
    parts: [
      {
        part: "T1 · Wash",
        step: "Load a wide sound",
        tracks: [4],
        bank: "Synth 1",
        preset: "Dimension → pad",
        listen:
          "Hold A C E for four clicks. All three notes should swell and stay audible. Move E up to F. If the change disappears, try a shorter release.",
      },
      {
        part: "T2 · Bass",
        step: "Choose a round bass",
        tracks: [3],
        bank: "Synth 2",
        preset: "FM → sub bass",
        listen:
          "Play A twice, then F twice under the wash. Hear two soft attacks per bar and a clear drop to F. If a note vanishes, go up an octave before adding volume.",
      },
      {
        part: "T3 · Kit",
        step: "Find three hits",
        tracks: [0, 1, 2],
        bank: "Drum 1",
        preset: "DBox → LO-FI",
        listen:
          "Alternate kick and snare under the wash. Choose a soft thump and a snare that cuts through on 2 and 4. Add a closed hat between beats. Can you still hear the chord change?",
      },
      {
        part: "T4 · Air",
        step: "Give it a voice",
        tracks: [5],
        bank: "Synth 3",
        preset: "Dimension → celesta",
        listen:
          "Play E G E above the wash. Listen for three clear starts and a breath before the next bar. If the last E lingers, shorten the tail or try a drier bell.",
      },
    ],
  },
  xy: {
    title: "Factory presets",
    intro:
      "In Instrument, hold Shift and press the destination track. Click dark gray if needed to browse by category, then turn it to the first name in each pair. Turn mid gray to the preset and click it to load.",
    note: "These names come from a new project captured on OS 1.1.33. Your template may differ. For our hook, load the pluck directly on 8 even if you already hear it on 6. Compare alternatives over the same pattern at equal volume.",
    links: [
      ["Preset browser", "https://teenage.engineering/guides/op-xy/instrument"],
      ["Starting kit", "https://teenage.engineering/guides/op-xy/get-started"],
      [
        "Project capture",
        "https://github.com/NeoVand/op-xy-agent/blob/main/knowledge/presets/new-project.json",
      ],
    ],
    parts: [
      {
        part: "1 · Kit",
        step: "Find your tracks",
        tracks: [0, 1, 2],
        bank: "Drum engine",
        preset: "drum → boop",
        listen:
          "Tap low F, neighboring G and C♯ for kick, snare and hat. Hear a steady low pulse, a crack over it on 2 and 4 and short ticks in the gaps. Check the key map if you swap kits.",
      },
      {
        part: "3 · Bass",
        step: "Give it four bars",
        tracks: [3],
        bank: "Prism engine",
        preset: "bass → shoulder",
        listen:
          "Play low A on 3, 6, 9, 11 and 15 with the kick. Can you count five attacks? Listen especially for space between 9 and 11. Try less release if they run together.",
      },
      {
        part: "7 · Pad",
        step: "Choose the pad",
        tracks: [4],
        bank: "Axis engine",
        preset: "strings → draemy",
        listen:
          "Hold A C E for a bar, then move to E G B. Follow the shared E. It should stay clear as the other two voices change. If only one note sounds, check poly mode.",
      },
      {
        part: "8 · Pluck",
        step: "Pick a contrast",
        tracks: [5],
        bank: "Hardsync engine",
        preset: "pluck → dielectric",
        listen:
          "Play E C A D above the pad. Choose a quick, bright attack you can hear with the drums in. Leave room after the D on step 12 so the next E feels like an answer.",
      },
    ],
  },
  ko: {
    title: "Factory sounds & chops",
    intro:
      "In SOUND, choose the group and pad. Hold SOUND and type a sound number, or browse with − / +. These are factory library 1.1.0 numbers. If your slots differ, choose by ear or use the Sun Cut bank in Samples.",
    note: "Check pad 1 against A in KEYS before recording each pitched part. The bank’s SCKEYS is a single note for playing the chord yourself. SCSTAB already contains C E G.",
    links: [
      ["Sound mode", "https://teenage.engineering/guides/ep-133/modes"],
      ["EP Sample Tool", "https://teenage.engineering/apps/ep-sample-tool"],
    ],
    parts: [
      {
        part: "A · Kit",
        step: "Load a kick",
        tracks: [0, 1, 2],
        bank: "A1–3",
        preset: "018 · 121 · 216",
        listen:
          "Tap 1, 3, 2, 3. Listen for a short thump from kick thud, a dry crack from snare vinyl and a little grit between them from crunch hat 2.",
      },
      {
        part: "B · Bass",
        step: "Choose a bass",
        tracks: [3],
        bank: "B1",
        preset: "408 e bass pick",
        listen:
          "Play one A with the kick, then another in a gap. Pick a single note with a clear front and short tail. The kick should still punch through when they land together.",
      },
      {
        part: "C · Stabs",
        step: "Choose a short key",
        tracks: [4],
        bank: "C1",
        preset: "502 wurli clean",
        listen:
          "Choose a single electric piano note. Play C E G together over low A, then lift. Listen for the G adding color and the chord getting out of the way of the next snare.",
      },
      {
        part: "D · Chops",
        step: "Cut four pieces",
        tracks: [5],
        bank: "C9 → group D",
        preset: "Voice or SCCHOP",
        listen:
          "Speak four evenly spaced syllables or slice SCCHOP. Try the cuts in reverse order. Listen for clear starts without a fragment of the previous word.",
      },
    ],
  },
  digitakt: {
    title: "Sample choices",
    intro:
      "Start with the nine Glass Signal hits in Samples. For other drum colors try BD Velvet, SD Digit and HH Digit if available. These are examples pictured in the Digitakt manual. Your +Drive and project slots may differ.",
    note: "In Settings → Samples browse FACTORY. Preview with FUNC + YES. Select with YES, then RIGHT → LOAD TO PROJ. On the destination track choose SAMP on SRC. Keep the four T5 chords in the project so the sample locks can reach them.",
    links: [
      ["Sample browser", manuals.digitakt + "#page=64"],
      ["Project samples", manuals.digitakt + "#page=65"],
    ],
    parts: [
      {
        part: "T1 Kick",
        step: "Keep the recording",
        tracks: [0],
        bank: "Kick",
        preset: "GLKICK",
        listen:
          "Try BD Velvet or another round kick. Count four even pulses. Can you hear the bass arrive on step 3? Shorten the kick tail if the two notes blur.",
      },
      {
        part: "T2 Snare",
        step: "Fill the drum and bass tracks",
        tracks: [1],
        bank: "Snare",
        preset: "GLSNR",
        listen:
          "Try SD Digit on 5 and 13. Pick a dry snap that still cuts through the kick with the echoes on. Turn it down until it sits just behind the pulse.",
      },
      {
        part: "T3 Hat",
        step: "Fill the drum and bass tracks",
        tracks: [2],
        bank: "Hat",
        preset: "GLHAT",
        listen:
          "Try HH Digit between kicks. Choose a tick short enough to leave a gap before the next kick. If it sounds like continuous hiss, reduce decay.",
      },
      {
        part: "T4 Bass",
        step: "Fill the drum and bass tracks",
        tracks: [3],
        bank: "Bass",
        preset: "GLBASS · A2",
        listen:
          "Start from a single A2. Play steps 3, 6 and 11. Choose a bass you can hum under the kick, with a clean stop before the next chord.",
      },
      {
        part: "T5 Stab",
        step: "Collect four chord samples",
        tracks: [4],
        bank: "GLAM · GLEM · GLF · GLDM",
        preset: "Am · Em · F · Dm",
        listen:
          "Try four short, dry chords in order. Play each twice, then add delay. If you lose the second attack in the echoes, trim the source before turning up the track.",
      },
      {
        part: "T6 Bell",
        step: "Put Am back and add the bell",
        tracks: [5],
        bank: "Bell",
        preset: "GLBELL · A4",
        listen:
          "Try a single tuned A4 with a glassy edge. Play A E C with delay off first. Make sure you hear three pitches above the chords before adding repeats.",
      },
    ],
  },
  mpc: {
    title: "Sample choices",
    intro:
      "Use the nine Velvet Line WAVs in Samples or record your own. These are bank A pad assignments. Keep the pad order and match the two single notes to the originals so the 16 Levels exercises stay in tune.",
    note: "Check the attacks with 16 Levels off. Compare two sounds at the same volume over the groove. Keep the one that makes the next part easier to hear. Save both the sounds and program to disk.",
    links: [["MPC2000 manual", manuals.mpc]],
    parts: [
      {
        part: "01 Kit",
        step: "Complete the bottom row",
        tracks: [0, 1, 2],
        bank: "A01–03",
        preset: "VLKICK · VLSNR · VLHAT",
        listen:
          "Play two quick kicks across the bar line. Pick a tight thump that lets both through. Add a dry snare on 2 and 4 and a hat that stays crisp when you tap it softly.",
      },
      {
        part: "02 Bass",
        step: "Complete the bottom row",
        tracks: [3],
        bank: "A04",
        preset: "VLBASS · A2",
        listen:
          "Match one clean bass note to A2. Play it with the kick, then alone. You should hear the pitch in both. A shorter tail leaves room for the kick pickup.",
      },
      {
        part: "03 Keys",
        step: "Put chords under four fingers",
        tracks: [4],
        bank: "A05–08 · VLAM · VLF · VLDM · VLEM",
        preset: "Am · F · Dm · Em",
        listen:
          "Try four piano hits, one chord per pad. Play one per bar and listen for the change from Am to F. Keep a little room sound if you can still hear the new chord immediately.",
      },
      {
        part: "04 Lead",
        step: "Reserve one pitched note",
        tracks: [5],
        bank: "A09",
        preset: "VLLEAD · A4",
        listen:
          "Match a single note to A4. Try E C A C with 16 Levels. Pick a tone that stays in tune as it fades and leaves space for the next piano hit.",
      },
    ],
  },
  m8: {
    title: "Instrument recipes",
    intro:
      "Build these sounds in the instrument slots from Night Drive. The numbers are hexadecimal. Save a copy before trying a different instrument, since several phrases can share a slot.",
    note: "When swapping a patch, keep TRANSP. off for drums and on for pitched parts. Compare the same phrase solo and in the song. Adjust one control at a time, then save the version you like.",
    links: [["M8 manual", manual]],
    parts: [
      {
        part: "Kick",
        step: "Choose a drum engine",
        tracks: [0],
        bank: "Instrument 00",
        preset: "MACROSYNTH · KICK",
        listen:
          "Try TIMBRE 50 and COLOR 68. Lower TIMBRE until the next bass note has a clear start. Bring it back up just enough to keep the thump.",
      },
      {
        part: "Snare",
        step: "Dial in the snap",
        tracks: [1],
        bank: "Instrument 01",
        preset: "MACROSYNTH · SNARE",
        listen:
          "Try TIMBRE 60 and COLOR 90. Listen on beats 2 and 4. Pick a crack that cuts through the kick and dies away before the next hat.",
      },
      {
        part: "Hats",
        step: "Set up track three",
        tracks: [2],
        bank: "Instrument 02",
        preset: "WAVSYNTH · NOISE",
        listen:
          "Use KIL01 for a tight tick. Try KIL03 on row E only. Listen for a little lift into the next bar without covering the first kick.",
      },
      {
        part: "Bass",
        step: "Build the bass patch",
        tracks: [3],
        bank: "Instrument 03",
        preset: "WAVSYNTH · SAW",
        listen:
          "Start with low-pass CUTOFF 70 and OFF09. Play repeated A-2 notes with the kick. Listen for a little gap between notes and a pitch you can hum.",
      },
      {
        part: "Chords",
        step: "Stack three notes",
        tracks: [4],
        bank: "Instruments 04 / 05",
        preset: "HYPERSYNTH · CHORD",
        listen:
          "Try 00 03 07 for minor and 00 04 07 for major. Play both on A to hear the middle voice rise. Put F under the major shape for the second bar.",
      },
      {
        part: "Lead",
        step: "Choose a lead",
        tracks: [5],
        bank: "Instrument 06",
        preset: "WAVSYNTH · PULSE 50%",
        listen:
          "Start with low-pass CUTOFF 88. Play A C E C A over the pad with delay off. Keep a tone you can sing back at low volume before adding space.",
      },
    ],
  },
  deluge: {
    title: "Factory presets",
    intro:
      "In an empty clip choose Kit or Synth and turn Select. The original factory card uses numbers. The OLED card adds names. If your card differs, try the listening tests below.",
    note: "The grid uses Deluge row names. Middle C is C3. Synth 003 plays two octaves lower, so enter A3, F3, C4 and G3 to hear A1, F1, C2 and G1. With another bass, match the preview by ear.",
    links: [["Factory library", factoryLibrary]],
    parts: neonPresets,
  },
};

export function soundLayers(id: Instrument): Setup["layers"] {
  return soundGuides[id].parts.map(({ part, tracks }) => [part, tracks]);
}
