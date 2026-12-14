import { chapter, fieldManual } from "../session.ts";
import { study } from "./study.ts";
import type { DeviceId } from "../hardware.ts";
export function musicLessons(id: DeviceId) {
  const ko = id === "ko",
    xy = id === "xy";
  const guide = ko ? "ep-133/how-to" : xy ? "op-xy/sequencer" : "7";
  const l = study<string>(
    id,
    id === "field" ? fieldManual : "https://teenage.engineering/guides/",
  );
  const keys = ko
    ? "KEYS|KEYS+P1|KEYS+X|KEYS+Y|P1 P2 P3"
    : xy
      ? "INSTRUMENT PLAYER|na nb nc nd ne nF nG nA"
      : "SYNTH SEQ|na nb nc nd ne nF nG nA";
  const play = ko ? "P1 P3 P5 P8" : "na nc ne nA";
  const chord = ko ? "P1+P3+P5|P4+P6+P8" : "na+nc+ne|nd+nF+nA";
  return chapter(
    "A minor by ear",
    l(
      guide,
      "keys",
      "Hear where home is",
      "Open the A minor tab next to Hardware. Listen first, then find those pitches on your instrument.",
      [
        "Make a reference",
        keys,
        ko
          ? "Choose a single pitched sound with Key playback. Enter KEYS. Hold KEYS with 1 to transpose the layout. Hold KEYS and set X to A, Y to natural minor. Check that pad 1 plays A, then verify pads 2 and 3 against B and C before using this map."
          : xy
            ? "Use a spare synth track and switch off Players. Use the lower row of naturals. From the third natural key play A B C D E F G A."
            : "Select a poly synth with SEQ off. Between the last two black keys of a group of three sits A. Walk the white keys from that A to the next A.",
        ko
          ? "If the whole row sounds sharp, tune the sample. A scale setting cannot repair a detuned source."
          : "The small gaps B–C and E–F have no black key between them. The other steps are twice that size.",
      ],
      [
        "Sing before playing",
        play,
        ko
          ? "With pad 1 tuned to A, pads 1 through 8 rise A B C D E F G A. Play 1, 3, 5, 8. Sing back the first pitch."
          : "Play A C E and high A one at a time. Pause before the last note and sing it first. Check yourself against the key.",
        "The same letter an octave up sounds higher but still feels like home. Change octave if the phrase is uncomfortable.",
      ],
      [
        "Make a question",
        ko ? "P1 P3 P2|P1" : "na nc nb|na",
        "Play A C B and wait. Then play A C B A. Try the last A an octave higher and decide which sounds final.",
        "A melody can stay entirely in the scale and still need a resolution. Put the long note where you want the listener to rest.",
      ],
    ),
    l(
      guide,
      "chords",
      "Build seven chords",
      "Learn one shape-building rule and use it on every note.",
      [
        "Leave a space",
        chord,
        "Take the A minor scale. Choose A, skip B, take C, skip D, take E. Hold those three pitches together. Repeat starting on D for D F A.",
        ko
          ? "For D minor use 4, 6, 8. If pitches steal one another, check Key play mode and available voices."
          : "Use poly mode. If one pitch disappears, check voice count and release before assuming a wrong note.",
      ],
      [
        "Walk up the scale",
        ko ? "P1 P2 P3 P4 P5 P6 P7" : "na nb nc nd ne nF nG",
        "In the A minor tab play Am, B°, C, Dm, Em, F and G in order. The three notes are shown for each. Try them on the hardware. Wrap around after G.",
        "B D F sounds unstable. Use that diminished chord briefly on the way back to A C E.",
      ],
      [
        "Make a small move",
        ko ? "P1+P3+P5|P1+P3+P6" : "na+nc+ne|na+nc+nF",
        "Play Am, then keep A and C down and move E up to F. Compare F A C with A C F. Same chord, different lowest note.",
        "Moving one chord member up or down an octave is an inversion. Use the nearest shape when the top line should flow.",
      ],
    ),
    l(
      guide,
      "bass",
      "Make the bass choose",
      "Hear one upper shape take on two different meanings.",
      [
        "Hold the top",
        ko ? "P3 P5" : "nc ne",
        "Repeat C and E together. In the A minor tab choose Am. Set the four tune slots to C E C E. Press Together.",
        "Sing C while the low A sounds. It gives A minor its dark third.",
      ],
      [
        "Change the floor",
        ko ? "P1 P3" : "na nc",
        "Keep the four slots. Choose C and replay Together. On hardware try playing low A, then low C under that same high pair.",
        "Now C is the root. For a stronger demonstration hold only C and E upstairs while changing the bass alone.",
      ],
      [
        "Put the parts in different places",
        ko ? "KEYS+MINUS" : xy ? "MINUS" : "LEFT",
        "Move the bass down one octave. Leave the chord near the middle and put a two-note reply higher. Check the phrase on a small speaker.",
        "If a very low note vanishes, move it up or brighten its attack. A louder bass is only one possible fix.",
      ],
    ),
    l(
      guide,
      "lead",
      "Write with rhythm first",
      "Turn a repeated note into a hook, then add just two more pitches.",
      [
        "Find the pulse",
        ko ? "P1" : xy ? "na|S1 S5 S9 S13" : "na",
        "In the A minor tab set every slot to A and choose Am. Compare On beats with Push ahead. Clap it and copy the rhythm without changing notes.",
        "Count four groups of four steps. Straight hits are 1, 5, 9, 13. The pushed version moves the middle hits to 4 and 7.",
      ],
      [
        "Give it a contour",
        ko ? "P1 P3 P5 P3" : "na nc ne nc",
        "Set A C E C and compare Melody with Together. Keep the same shape while trying F and Em beneath it.",
        "A short note outside the chord can pull you forward. A long one asks for more attention. Try changing the last C to B over Em.",
      ],
      [
        "Leave room for a reply",
        ko ? "P1 P3 P5" : xy ? "na S1|nc S4|ne S7" : "na nc ne",
        "On your instrument omit the fourth note for one bar. In the next bar answer with E C A. Keep your favorite rhythm unchanged.",
        "If you can still recognize the question after changing pitches, the rhythm is carrying your hook.",
      ],
    ),
    l(
      ko ? "ep-133/how-to" : xy ? "op-xy/auxiliary" : "40",
      "keys",
      "Transpose without losing the tune",
      "Keep A minor as home. Compare one octave move, one step in the scale and a whole-key shift.",
      [
        "Move the register",
        ko
          ? "KEYS+PLUS|KEYS+MINUS"
          : xy
            ? "SHIFT+PLUS|SHIFT+MINUS"
            : "RIGHT|LEFT",
        xy
          ? "On a copied synth pattern, SHIFT + plus moves the sequence up an octave. Return with SHIFT + minus. On a drum sampler the same gesture changes notes by semitones."
          : "Shift the keyboard up one octave, play A C E, then shift down. You moved twelve semitones and kept the note names.",
        "An octave changes where a part sits. An already recorded tape or sample does not move when you shift the keyboard.",
      ],
      [
        "Move in the scale",
        ko ? "P1+P3+P5|P2+P4+P6" : "na+nc+ne|nb+nd+nF",
        "Move A C E one scale position higher to B D F. Listen for the changed chord color. Return to A C E.",
        "You stayed in A minor. The uneven gaps mean the pitches moved by different numbers of semitones.",
      ],
      [
        "Move the entire song",
        ko ? "KEYS+X" : xy ? "AUXILIARY T1 M1|K1 K2 K3|M2" : "SYNTH|na nc ne",
        "In the A minor tab tap + twice. Replay Together. A C E becomes B D F♯ because every pitched note moved up two semitones. Reset to A minor.",
        ko
          ? "Use KEYS + X for a new playing key. Check bass and melody separately and re-record in a new scene. Recorded audio stays at its sampled pitch."
          : xy
            ? "Try Brain on the pitched tracks only. Its scale-aware movement can differ from a fixed shift. Project transpose also moves drums, so audition on a copy."
            : "Replay the new shapes on a separate track if tempo must stay fixed. Changing tape speed also changes the time.",
      ],
    ),
  );
}
