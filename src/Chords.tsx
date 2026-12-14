import { Music2, Play, Square } from "lucide-react";
import { original, type Player } from "./audio";
import { hex, palette, startingChords } from "./song";
export type ChordProps = {
  player: Player;
  chords: number[];
  setChords: (values: number[]) => void;
};
export function Chords({ player, chords, setChords }: ChordProps) {
  const playing = player.mode === "chords";
  const current = playing ? Math.floor(player.step / 16) : -1;
  const hook = playing && !player.mix.current.muted.includes(5);
  const names = chords.map((index) => palette[index]);
  function change(next: number[]) {
    player.stop();
    setChords(next);
  }
  function hear(lead: boolean) {
    player.play("chords", { ...original, muted: lead ? [] : [5], chords });
  }
  return (
    <section className="harmony builder">
      <div className="eyebrow">
        <Music2 size={17} />A minor · Four bars
      </div>
      <p>
        Pick one chord per bar. Keep your M8 project on the chromatic scale for
        these transpose values.
      </p>
      <div className="chords">
        {names.map((ch, i) => (
          <label key={i} className={i === current ? "playing" : ""}>
            <select
              aria-label={"Chord " + (i + 1)}
              value={chords[i]}
              onChange={(e) =>
                change(chords.map((c, j) => (i === j ? +e.target.value : c)))
              }
            >
              {palette.map((opt, j) => (
                <option key={j} value={j}>
                  {opt.name}
                </option>
              ))}
            </select>
            <span>{ch.tones.join(" ")}</span>
          </label>
        ))}
      </div>
      <div className="hear-actions">
        <button disabled={hook} className="primary" onClick={() => hear(false)}>
          {playing && !hook ? (
            <>
              <Square size={13} fill="currentColor" />
              Stop
            </>
          ) : (
            <>
              <Play size={13} fill="currentColor" />
              Rhythm
            </>
          )}
        </button>
        <button
          disabled={playing && !hook}
          className="secondary"
          onClick={() => hear(true)}
        >
          {hook ? "Stop" : "With hook"}
        </button>
      </div>
      <table>
        <thead>
          <tr>
            <th>Row</th>
            <th>Bass TSP</th>
            <th>Pad PH</th>
            <th>Pad TSP</th>
          </tr>
        </thead>
        <tbody>
          {names.map((v, i) => (
            <tr key={i} className={current === i ? "accent" : ""}>
              <td>{i}</td>
              <td>{hex(v.offset)}</td>
              <td>{v.ph}</td>
              <td>{hex(v.padOffset)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        {chords.includes(1)
          ? "B° needs its own sound. Clone PH 04 and its instrument separately. Keep A-3, set intervals to 00 03 06 and use TSP 02."
          : "Reuse bass PH 03. Pad PH 04 plays Am, PH 05 plays F. Use your own phrase numbers if different."}
      </p>
      <button className="text-action" onClick={() => change(startingChords)}>
        Restore Am · F · C · G
      </button>
    </section>
  );
}
