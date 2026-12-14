import {
  bpm,
  eventAt,
  padVoicing,
  palette,
  parts,
  pattern,
  type Pattern,
} from "./song.ts";
import { useEffect, useRef, useState } from "react";

const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);
function synth(
  ctx: AudioContext,
  out: AudioNode,
  noise: AudioBuffer,
  t: number,
  tr: number,
  n: number,
  dt: number,
  intervals: number[],
  style: Mix["style"],
) {
  function envelope(
    dest: AudioNode,
    gain: number,
    release: number,
    attack = 0.003,
    hold = 0,
  ) {
    const v = ctx.createGain();
    v.connect(dest);
    v.gain.setValueAtTime(0, t);
    v.gain.linearRampToValueAtTime(gain, t + attack);
    v.gain.setValueAtTime(gain, t + attack + hold);
    v.gain.exponentialRampToValueAtTime(0.0001, t + release);
    return v;
  }
  function tone(
    dest: AudioNode,
    wave: OscillatorType,
    freq: number,
    life: number,
    end?: number,
  ) {
    const osc = ctx.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, t);
    if (end) osc.frequency.exponentialRampToValueAtTime(end, t + 0.065);
    osc.connect(dest);
    osc.start(t);
    osc.stop(t + life + 0.02);
  }
  function filter(
    dest: AudioNode,
    type: BiquadFilterType,
    hz: number,
    to?: number,
  ) {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(hz, t);
    f.Q.value = 0.8;
    if (to) f.frequency.exponentialRampToValueAtTime(to, t + 0.16);
    f.connect(dest);
    return f;
  }
  const f = hz(n);
  if (tr === 0) {
    tone(envelope(out, 0.76, 0.46, 0.002), "sine", f * 3, 0.47, f * 0.77);
    tone(envelope(out, 0.09, 0.022, 0.001), "triangle", f * 13, 0.022, f);
  } else if (tr === 1 || tr === 2) {
    const sn = tr === 1;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.connect(
      filter(
        envelope(
          out,
          sn ? 0.38 : 0.23,
          sn ? 0.32 : 0.115,
          0.001,
          sn ? 0.038 : 0.002,
        ),
        "highpass",
        sn ? 1150 : 7200,
      ),
    );
    src.start(t);
    src.stop(t + 0.36);
    if (sn) tone(envelope(out, 0.28, 0.17), "triangle", f, 0.18, f * 0.61);
  } else if (tr === 3) {
    const length = style === "field" ? 7 : style === "xy" ? 1.35 : 1.92;
    const a = envelope(out, 0.23, dt * length, 0.004, dt * length * 0.36);
    tone(
      filter(a, "lowpass", style === "field" ? 390 : 1200, 210),
      "sawtooth",
      f,
      dt * length,
    );
    tone(a, "sine", f, dt * length);
  } else if (tr === 4) {
    for (const interval of intervals) {
      for (const pan of [-0.8, 0.8]) {
        const p = ctx.createStereoPanner();
        p.pan.value = pan;
        p.connect(out);
        const v =
          style === "ko"
            ? envelope(p, 0.067, dt * 3.3)
            : envelope(
                p,
                0.056,
                dt * 16.9,
                style === "field" ? 0.39 : 0.12,
                dt * 12,
              );
        tone(
          filter(v, "lowpass", 950, 1550),
          "sawtooth",
          hz(n + interval) * (1 + pan * (style === "field" ? 0.008 : 0.004)),
          dt * (style === "ko" ? 3.4 : 17),
        );
      }
    }
  } else {
    if (style === "ko") {
      tone(envelope(out, 0.21, dt * 2.4, 0.009), "triangle", f, dt * 2.5);
      tone(envelope(out, 0.08, dt * 1.6), "sine", f * 3, dt * 2);
      return;
    }
    const a = filter(
      envelope(out, 0.117, dt * 2.9, 0.014, 0.05),
      "lowpass",
      3500,
      1100,
    );
    tone(a, "triangle", f, dt * 3);
    tone(a, "square", f * 1.004, dt * 3);
    tone(envelope(out, 0.04, dt * 3), "sine", f * 2, dt * 3);
  }
}
export type AudioMode = "song" | "lab" | "lesson" | "ear" | "chords";
export type Mix = {
  grid: Pattern;
  muted: number[];
  tempo: number;
  swing: number;
  style?: import("./session").Instrument;
  arrangement?: number[][];
  allChords?: boolean;
  chords?: number[];
};
export const original: Mix = { grid: pattern, muted: [], tempo: bpm, swing: 0 };
export function usePlayer(volume: number) {
  const context = useRef<AudioContext | null>(null);
  const master = useRef<GainNode | null>(null);
  const frame = useRef(0);
  const [mode, setMode] = useState<AudioMode | null>(null);
  const [step, setStep] = useState(0);
  const mix = useRef(original);
  const [error, setError] = useState("");
  function stop() {
    cancelAnimationFrame(frame.current);
    if (context.current && master.current) {
      const g = master.current;
      g.gain.setTargetAtTime(0, context.current.currentTime, 0.009);
      setTimeout(() => g.disconnect(), 80);
      master.current = null;
    }
    setMode(null);
    setStep(0);
  }
  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      void context.current?.close();
    },
    [],
  );
  useEffect(() => {
    if (master.current)
      master.current.gain.setTargetAtTime(
        volume,
        context.current!.currentTime,
        0.01,
      );
  }, [volume]);
  function play(which: AudioMode, settings: Mix = original, offset = 0) {
    stop();
    if (mode === which && which !== "ear") return;
    setError("");
    try {
      const c = (context.current ??= new AudioContext());
      if (c.state !== "running")
        void c.resume().catch(() => {
          stop();
          setError("Enable audio in your browser, then try again.");
        });
      mix.current = settings;
      const output = c.createGain();
      master.current = output;
      output.gain.value = volume;
      output.connect(c.destination);
      const bus = c.createDynamicsCompressor();
      bus.threshold.value = -12;
      bus.ratio.value = 4;
      bus.attack.value = 0.005;
      bus.connect(output);
      const noise = c.createBuffer(
        1,
        Math.ceil(c.sampleRate * 0.4),
        c.sampleRate,
      );
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++)
        samples[i] = Math.random() * 2 - 1;
      const delay = c.createDelay(),
        wet = c.createGain(),
        lead = c.createGain();
      delay.delayTime.value = 45 / settings.tempo;
      wet.gain.value =
        which === "ear"
          ? 0
          : settings.style === "field"
            ? 0.54
            : settings.style === "ko"
              ? 0.12
              : 0.29;
      lead.connect(delay);
      lead.connect(bus);
      delay.connect(wet);
      wet.connect(bus);
      wet.connect(delay);
      setMode(which);
      const full = which === "song";
      let tick = offset,
        when = c.currentTime + 0.04;
      const end = full
        ? (settings.arrangement ?? parts).length * 64
        : which === "chords"
          ? 64
          : which === "ear"
            ? offset + (settings.allChords ? 64 : 16)
            : Infinity;
      // A new note replaces the previous voice on its track. Send tails continue.
      const voices: GainNode[] = [];
      const queue: { tick: number; when: number }[] = [];
      function update() {
        const now = c.currentTime;
        if (when < now - 0.12) when = now;
        while (when < now + 0.1 && tick < end) {
          const { grid, tempo, muted, swing } = mix.current;
          const dt = 15 / tempo;
          const bar = Math.floor(tick / 16) % 4;
          const chords = mix.current.chords;
          const chord = chords ? palette[chords[bar]] : null;
          const section = full
            ? settings.arrangement?.[Math.floor(tick / 64)]
            : undefined;
          grid.forEach((_, i) => {
            const val =
              section && !section.includes(i)
                ? 0
                : chord && (i === 3 || i === 4)
                  ? grid[i][tick % 16]
                    ? grid[i][tick % 16] + chord.offset
                    : 0
                  : eventAt(grid, i, tick, full && !section);
            if (val || muted.includes(i))
              voices[i]?.gain.setTargetAtTime(0, when, 0.004);
            if (val && !muted.includes(i)) {
              const voice = c.createGain();
              voice.connect(i === 5 ? lead : bus);
              voices[i] = voice;
              synth(
                c,
                voice,
                noise,
                when,
                i,
                val,
                dt,
                chord
                  ? padVoicing(chord, settings.style).intervals
                  : [0, bar === 0 ? 3 : 4, 7],
                settings.style,
              );
            }
          });
          queue.push({ tick, when });
          when += dt * (1 + ((tick % 2 ? -1 : 1) * swing) / 6);
          tick++;
        }
        while (queue.length && queue[0].when <= now)
          setStep(queue.shift()!.tick);
        if (tick >= end && now > when + 0.2) {
          stop();
          return;
        }
        frame.current = requestAnimationFrame(update);
      }
      update();
    } catch {
      stop();
      setError("Audio unavailable. Open in a browser with Web Audio support.");
    }
  }
  return { mode, step, stop, play, mix, error };
}
export type Player = ReturnType<typeof usePlayer>;
