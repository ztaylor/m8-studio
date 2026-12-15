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
export function synth(
  ctx: BaseAudioContext,
  out: AudioNode,
  noise: AudioBuffer,
  t: number,
  tr: number,
  n: number,
  dt: number,
  intervals: number[],
  style: Mix["style"],
  step: number,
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
  if (style === "deluge" && tr >= 3) {
    if (tr === 3) {
      const body = envelope(out, 0.32, dt * 1.5, 0.004, dt * 0.4);
      tone(body, "sine", f, dt * 1.5);
      tone(filter(body, "lowpass", 1140, 215), "sawtooth", f, dt * 1.5);
    } else if (tr === 4) {
      for (const interval of intervals) {
        for (const side of [-1, 1]) {
          const pan = ctx.createStereoPanner();
          pan.pan.value = side * 0.68;
          pan.connect(out);
          const pad = filter(
            envelope(pan, 0.061, dt * 14, 0.075, dt * 11.45),
            "lowpass",
            1850,
            940,
          );
          tone(pad, "sawtooth", hz(n + interval) * (1 + side * 0.003), dt * 14);
        }
      }
    } else {
      const life = dt * 2.35;
      const pluck = envelope(out, 0.15, life, 0.009, dt * 0.77);
      tone(filter(pluck, "lowpass", 3600, 1050), "square", f, life);
      tone(pluck, "triangle", f * 1.002, life);
      tone(envelope(out, 0.035, 0.16), "sine", 2 * f, 0.17);
    }
    return;
  }
  if (style === "mpc" || style === "digitakt") {
    const dub = style === "digitakt";
    if (tr === 0) {
      tone(
        envelope(out, 0.8, dub ? 0.55 : 0.37, 0.001, 0.027),
        "sine",
        dub ? 175 : 133,
        0.55,
        dub ? 49 : 59,
      );
      tone(envelope(out, 0.21, 0.039, 0.001), "triangle", 1150, 0.045, 80);
    } else if (tr === 1 || tr === 2) {
      const sn = tr === 1;
      const src = ctx.createBufferSource();
      src.buffer = noise;
      src.connect(
        filter(
          envelope(
            out,
            sn ? 0.66 : 0.29,
            sn ? 0.29 : dub ? 0.2 : 0.112,
            0.001,
            sn ? 0.026 : 0.003,
          ),
          sn ? "bandpass" : "highpass",
          sn ? (dub ? 3300 : 1950) : 6500,
        ),
      );
      src.start(t);
      src.stop(t + 0.32);
      if (sn) tone(envelope(out, 0.34, 0.168), "triangle", 221, 0.18, 167);
    } else if (tr === 3) {
      const a = envelope(out, 0.31, dub ? 0.29 : 0.53, 0.008, 0.082);
      tone(a, "sine", f, 0.54);
      tone(
        filter(a, "lowpass", 530, 170),
        dub ? "sawtooth" : "triangle",
        f,
        0.54,
      );
    } else if (tr === 4) {
      for (const v of intervals) {
        const p = hz(n + v);
        const a = envelope(out, 0.125, dub ? 0.33 : 0.79, 0.004, 0.043);
        tone(
          filter(a, "lowpass", dub ? 2300 : 1450, dub ? 360 : 690),
          dub ? "sawtooth" : "triangle",
          p,
          dub ? 0.34 : 0.8,
        );
        tone(a, "sine", p * 1.003, dub ? 0.34 : 0.8);
        tone(envelope(out, 0.044, 0.165), "sine", p * 3.99, 0.17);
      }
    } else {
      tone(
        envelope(out, 0.23, 0.41, 0.009, 0.028),
        dub ? "sine" : "triangle",
        f,
        0.42,
      );
      tone(envelope(out, 0.065, 0.12), "sine", f * (dub ? 2.997 : 2.005), 0.13);
    }
    return;
  }
  if (style === "ko") {
    // The EP study uses original synthesized sounds. Give offbeat hats a
    // lighter touch, and leave space between the pickup and the next kick.
    const hiss = (dest: AudioNode, duration: number) => {
      const src = ctx.createBufferSource();
      src.buffer = noise;
      src.start(t);
      src.stop(t + duration);
      src.connect(dest);
    };
    if (tr === 0) {
      const gain = step === 15 ? 0.59 : 0.9;
      tone(envelope(out, gain, 0.365, 0.001, 0.03), "sine", 148, 0.37, 53);
      tone(envelope(out, 0.22, 0.13), "triangle", 186, 0.14, 82);
      hiss(filter(envelope(out, 0.2, 0.035), "lowpass", 2000), 0.04);
    } else if (tr === 1) {
      hiss(
        filter(envelope(out, 0.68, 0.25, 0.001, 0.026), "bandpass", 2350, 1250),
        0.27,
      );
      tone(envelope(out, 0.4, 0.19, 0.001, 0.01), "triangle", 217, 0.2, 164);
      tone(envelope(out, 0.16, 0.09), "sine", 346, 0.1);
    } else if (tr === 2) {
      hiss(
        filter(
          envelope(
            out,
            step % 4 === 0 ? 0.26 : 0.14,
            step % 4 === 0 ? 0.123 : 0.084,
            0.001,
          ),
          "highpass",
          6050,
        ),
        0.13,
      );
    } else if (tr === 3) {
      const a = envelope(out, 0.36, dt * 2.68, 0.008, dt * 0.93);
      tone(a, "sine", f, dt * 2.7);
      tone(filter(a, "lowpass", 470, 130), "triangle", f * 2, dt * 2.7);
    } else if (tr === 4) {
      for (const interval of intervals) {
        const pitch = hz(n + interval);
        const length = dt * (step === 9 ? 1.45 : 2.12);
        const a = envelope(out, 0.13, length, 0.003, length * 0.23);
        tone(a, "triangle", pitch, length);
        tone(a, "sine", pitch * 0.996, length);
        tone(envelope(out, 0.062, 0.12, 0.001), "sine", pitch * 4.02, 0.13);
      }
    } else {
      // A short consonant and two resonances suggest the vowels of
      // “cut / that / beat / up”. The learner records the actual words.
      const [low, high] =
        step === 13 ? [310, 2330] : step === 11 ? [810, 1570] : [625, 1180];
      const duration = dt * (step === 3 || step === 13 ? 0.88 : 1.34);
      hiss(filter(envelope(out, 0.28, 0.052, 0.001), "highpass", 3200), 0.055);
      for (const formant of [low, high]) {
        const resonance = filter(
          envelope(out, 0.37, duration, 0.016, duration * 0.23),
          "bandpass",
          formant,
        );
        resonance.Q.value = 4;
        tone(resonance, "sawtooth", f * 0.56, duration, f * 0.486);
      }
    }
    return;
  }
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
        const v = envelope(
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
          dt * 17,
        );
      }
    }
  } else {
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
export type AudioMode = "draft" | "song" | "lab" | "lesson" | "ear" | "chords";
export type Mix = {
  grid: Pattern;
  leadBars?: Pattern;
  muted: number[];
  tempo: number;
  swing: number;
  style?: import("./session").Instrument;
  arrangement?: number[][];
  allChords?: boolean;
  chords?: number[];
  transpose?: number;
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
  function play(
    which: AudioMode,
    settings: Mix = original,
    offset = 0,
    clip?: AudioBuffer,
  ) {
    stop();
    // A preview for another instrument replaces the current one in a single click.
    if (
      mode === which &&
      which !== "ear" &&
      (which !== "song" || mix.current.style === settings.style)
    )
      return;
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
      if (clip) {
        const hit = c.createBufferSource();
        hit.buffer = clip;
        hit.connect(output);
        hit.onended = () => {
          if (master.current === output) stop();
        };
        setMode("ear");
        hit.start();
        return;
      }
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
          : settings.style === "digitakt"
            ? 0.43
            : settings.style === "mpc"
              ? 0.07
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
        // Recover from a delayed animation frame only while sequencing.
        // Once the final note is scheduled, 'when' is the fixed end time.
        if (tick < end && when < now - 0.12) when = now;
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
                  : i === 5 && mix.current.leadBars
                    ? mix.current.leadBars[bar][tick % 16]
                    : eventAt(grid, i, tick, full && !section);
            if (val || muted.includes(i))
              voices[i]?.gain.setTargetAtTime(0, when, 0.004);
            if (val && !muted.includes(i)) {
              const voice = c.createGain();
              voice.connect(
                i === 5 || (i === 4 && settings.style === "digitakt")
                  ? lead
                  : bus,
              );
              voices[i] = voice;
              synth(
                c,
                voice,
                noise,
                when,
                i,
                val + (i >= 3 ? (settings.transpose ?? 0) : 0),
                dt,
                chord
                  ? padVoicing(chord, settings.style).intervals
                  : [0, bar === 0 ? 3 : 4, 7],
                settings.style,
                tick % 16,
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
  function preview(buffer: AudioBuffer) {
    play("ear", original, 0, buffer);
  }
  return { mode, step, stop, play, preview, mix, error };
}
export type Player = ReturnType<typeof usePlayer>;
