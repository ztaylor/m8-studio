import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { synth, type Player } from "./audio";
import {
  bankInfo,
  bankPads,
  monoWav,
  packBank,
  type BankId,
  type BankCourse,
  type Voice,
} from "./banks";
import { colors } from "./song";

async function renderHit(c: BankCourse, v: Voice) {
  const rate = bankInfo[c.id].rate;
  const ctx = new OfflineAudioContext(1, Math.round(rate * v.seconds), rate);
  const noise = ctx.createBuffer(1, Math.ceil(rate * 0.4), rate);
  // Keep the noise burst consistent across auditions, exports and reloads.
  let seed = 1234567 + v.track;
  const hiss = noise.getChannelData(0);
  for (let i = 0; i < hiss.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    hiss[i] = seed / 2147483648 - 1;
  }
  synth(
    ctx,
    ctx.destination,
    noise,
    0,
    v.track,
    v.note,
    15 / c.tempo,
    v.intervals ?? [],
    c.id,
    v.step ?? 0,
  );
  const buffer = await ctx.startRendering();
  const data = buffer.getChannelData(0);
  const peak = data.reduce((max, n) => Math.max(max, Math.abs(n)), 0);
  if (!peak) throw new Error("Empty sample");
  // Leave 2 dB of headroom. Fade the last 5 ms and audition the exact PCM values.
  const gain = 0.79 / peak;
  for (let i = 0; i < data.length; i++) {
    const fade = Math.min(1, (data.length - 1 - i) / (0.005 * rate));
    data[i] = Math.round(data[i] * gain * fade * 32768) / 32768;
  }
  return buffer;
}

function joinCuts(cuts: AudioBuffer[]) {
  const { sampleRate, length } = cuts[0];
  const buffer = new AudioBuffer({
    sampleRate,
    length: length * cuts.length,
    numberOfChannels: 1,
  });
  cuts.forEach((cut, i) =>
    buffer.copyToChannel(cut.getChannelData(0), 0, i * length),
  );
  return buffer;
}

function waveform(data: Float32Array) {
  const width = 64;
  let path = "";
  for (let x = 0; x < width; x++) {
    let peak = 0;
    for (
      let i = Math.floor((data.length * x) / width);
      i < Math.floor((data.length * (x + 1)) / width);
      i++
    )
      peak = Math.max(peak, Math.abs(data[i]));
    const h = Math.max(0.5, peak * 10);
    path += "M" + x + " " + (9 - h).toFixed(1) + "v" + (2 * h).toFixed(1);
  }
  return path;
}

async function renderBank(c: BankCourse) {
  const pads = bankPads(c);
  const buffers = new Map<string, AudioBuffer>();
  for (const p of pads) {
    if (p.voice) buffers.set(p.file, await renderHit(c, p.voice));
  }
  const files = pads.map((p) => {
    const buffer = p.voice
      ? buffers.get(p.file)!
      : joinCuts(
          pads
            .filter((other) => other.target.startsWith("D"))
            .map((other) => buffers.get(other.file)!),
        );
    const data = buffer.getChannelData(0);
    return {
      ...p,
      buffer,
      wav: monoWav(data, buffer.sampleRate),
      path: waveform(data),
    };
  });
  return { files, zip: new Uint8Array(packBank(c, files)) };
}

const banks = new Map<BankId, ReturnType<typeof renderBank>>();
function prepare(c: BankCourse) {
  if (!banks.has(c.id))
    banks.set(
      c.id,
      renderBank(c).catch((e) => {
        banks.delete(c.id);
        throw e;
      }),
    );
  return banks.get(c.id)!;
}

function downloads(bank: Awaited<ReturnType<typeof renderBank>>) {
  function link(data: Uint8Array<ArrayBuffer>, type: string) {
    return URL.createObjectURL(new Blob([data], { type }));
  }
  const zip = link(bank.zip, "application/zip");
  const files = bank.files.map((p) => ({
    ...p,
    url: link(p.wav, "audio/wav"),
  }));
  return {
    zip,
    files,
    dispose() {
      URL.revokeObjectURL(zip);
      files.forEach((p) => URL.revokeObjectURL(p.url));
    },
  };
}

export function Samples({ c, player }: { c: BankCourse; player: Player }) {
  const [last, choose] = useState("");
  const [bank, setBank] = useState<ReturnType<typeof downloads>>();
  const [error, setError] = useState(false);
  const info = bankInfo[c.id];
  useEffect(() => {
    let active = true;
    let dispose: (() => void) | undefined;
    prepare(c)
      .then((result) => {
        if (!active) return;
        const links = downloads(result);
        dispose = links.dispose;
        setBank(links);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
      dispose?.();
    };
  }, [c]);

  return (
    <div className="sample-deck">
      <div className="bank-head">
        <div>
          <h3>{c.song}</h3>
          <span>{info.rate / 1000} kHz · 16-bit mono</span>
        </div>
        {bank && (
          <a
            className="primary"
            download={info.archive}
            href={bank.zip}
            title="All WAVs and the pad map"
          >
            <Download size={15} /> ZIP · {bank.files.length} WAVs
          </a>
        )}
      </div>
      {!bank ? (
        <p role="status">
          {error ? (
            <>
              This browser couldn’t render the samples.{" "}
              <a
                href={
                  "https://github.com/ztaylor/pocket-tracks/releases/download/v2.5.0/" +
                  info.archive
                }
              >
                Download the ZIP from GitHub ↗
              </a>
            </>
          ) : (
            "Preparing samples…"
          )}
        </p>
      ) : (
        <div className="sample-grid">
          {bank.files.map((p) => {
            const cut = p.target.startsWith("D");
            const active = last === p.file && player.mode === "ear";
            return (
              <div
                key={p.file}
                className={cut ? "single-cut" : p.voice ? "" : "chop-source"}
              >
                <button
                  aria-label={"Play " + p.target + " " + p.label}
                  className={active ? "played" : ""}
                  onClick={() => {
                    player.preview(p.buffer);
                    choose(p.file);
                  }}
                >
                  <span>
                    <small>{p.target}</small>
                    {p.label}
                  </span>
                  <svg
                    viewBox="0 0 64 18"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path stroke={colors[p.voice?.track ?? 5]} d={p.path} />
                  </svg>
                </button>
                <a
                  download={p.file}
                  href={p.url}
                  title={p.file}
                  aria-label={"Download " + p.file}
                >
                  <Download size={12} />
                  WAV
                </a>
              </div>
            );
          })}
        </div>
      )}
      <p>
        {c.id === "ko"
          ? "Tap to preview. Chop the synthesized hook on C9 or load D1–D4 directly."
          : c.id === "mpc"
            ? "Tap a pad to hear it. Use bank A with 16 Levels off."
            : "Tap a pad to hear it. Use sample locks for the four T5 chords."}
      </p>
      <details>
        <summary>Load onto {c.name}</summary>
        <ol>
          {info.transfer.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        {info.links.map(([title, url]) => (
          <a key={url} href={url} target="_blank" rel="noreferrer">
            {title} ↗
          </a>
        ))}
        <p>
          <b>Recording through a cable?</b> {info.line} Silence alerts, start
          low and check the meter. Arm the sampler and tap a pad here.
        </p>
      </details>
    </div>
  );
}
