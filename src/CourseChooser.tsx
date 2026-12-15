import { memo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  Headphones,
  Play,
  Square,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Controls } from "./Controls";
import { M8Hardware } from "./Device";
import { usePlayer } from "./audio";
import { catalog, prefix, score, type Course } from "./library";
import { completed } from "./Sessions";
import markUrl from "./mark.svg?inline";
import "./chooser.css";

function savedPlace(course: Course) {
  const key = prefix(course.id);
  const done = completed(course);
  try {
    const index = Number(localStorage.getItem(key + "lesson"));
    const last = localStorage.getItem("pocket-tracks:last") === course.id;
    const started =
      done > 0 ||
      index > 0 ||
      !!JSON.parse(localStorage.getItem(key + "step") || "{}")[0];
    return { done, started, last, index };
  } catch {
    return { done, started: false, last: false, index: 0 };
  }
}

// Keep the full instrument drawings out of the audio clock's render path.
const InstrumentArt = memo(function InstrumentArt({
  course: c,
}: {
  course: Course;
}) {
  return (
    <div className="instrument-art" aria-hidden="true">
      {c.id === "m8" ? (
        <M8Hardware step={c.lessons[0].steps[0]} />
      ) : (
        <Controls id={c.id} title={c.song} tempo={c.tempo} />
      )}
    </div>
  );
});

// Each bar shows one beat, weighted by the active tracks in the arrangement.
const BeatStrip = memo(function BeatStrip({ course: c }: { course: Course }) {
  const bars = c.arrangement.flatMap((tracks) =>
    Array.from({ length: 16 }, (_, beat) => {
      const row = (beat % 4) * 4;
      const onsets = tracks.reduce(
        (sum, i) => sum + c.grid[i].slice(row, row + 4).filter(Boolean).length,
        0,
      );
      const accents = tracks.filter((i) => c.grid[i][row]).length;
      return Math.min(30, 3 + tracks.length + onsets * 1.35 + accents * 2.3);
    }),
  );
  return (
    <svg
      aria-hidden="true"
      viewBox={"0 0 " + bars.length * 4 + " 32"}
      preserveAspectRatio="none"
    >
      {bars.map((height, i) => (
        <rect
          key={i}
          x={i * 4}
          y={16 - height / 2}
          width="2.4"
          height={height}
          rx="1.2"
        />
      ))}
    </svg>
  );
});
function clock(seconds: number) {
  return (
    Math.floor(seconds / 60) +
    ":" +
    String(Math.floor(seconds % 60)).padStart(2, "0")
  );
}
export function CourseChooser({
  volume,
  setVolume,
}: {
  volume: number;
  setVolume: (n: number) => void;
}) {
  const [courses] = useState(() =>
    catalog.map((course) => ({ course, ...savedPlace(course) })),
  );
  const player = usePlayer(volume);
  const recent = courses.find(
    (c) => c.last && c.started && c.done < c.course.lessons.length,
  );
  const active = player.mode === "song" ? player.mix.current.style : null;
  return (
    <div className="chooser">
      <header>
        <div className="chooser-width">
          <div className="brand">
            <img src={markUrl} alt="" />
            Pocket Tracks
          </div>
          <label className="preview-level">
            {volume === 0 ? <VolumeX size={17} /> : <Volume2 size={17} />}
            <span>Preview volume</span>
            <input
              aria-label="Preview volume"
              type="range"
              min="0"
              max="1"
              step=".01"
              value={volume}
              onChange={(e) => setVolume(+e.target.value)}
            />
          </label>
        </div>
      </header>
      <main className="chooser-width">
        <div className="chooser-heading">
          <div>
            <h1>
              Choose your course<span>.</span>
            </h1>
            <p>
              Preview a track, then build it on your instrument one lesson at a
              time.
            </p>
          </div>
          {recent && (
            <a className="resume-course" href={"#" + recent.course.id}>
              <span>
                <small>Last session · {recent.course.name}</small>
                {recent.course.lessons[recent.index]?.title}
              </span>
              <ArrowRight size={19} />
            </a>
          )}
        </div>
        {player.error && <p role="alert">{player.error}</p>}
        <div className="course-grid">
          {courses.map(({ course: c, done, started, index }) => {
            const playing = active === c.id;
            const total = c.lessons.length;
            const complete = done === total;
            const title = c.id === "m8" ? "M8" : c.name;
            const action = complete
              ? "Review course"
              : started
                ? "Resume"
                : "Start course";
            const steps = c.arrangement.length * 64;
            const elapsed = playing ? player.step : 0;
            return (
              <article
                className={
                  "course-card " + c.id + (playing ? " is-playing" : "")
                }
                key={c.id}
              >
                <a
                  className="course-link"
                  href={"#" + c.id}
                  aria-label={action + " · " + c.name}
                  aria-describedby={c.id + "-lessons"}
                >
                  <InstrumentArt course={c} />
                  <div className="instrument-label">
                    <span className="maker">
                      {c.id === "m8"
                        ? "Dirtywave"
                        : c.id === "mpc"
                          ? "Akai"
                          : c.id === "digitakt"
                            ? "Elektron"
                            : c.id === "deluge"
                              ? "Synthstrom Audible"
                              : "Teenage Engineering"}
                    </span>
                    <h2>
                      {title}
                      {c.id === "m8" && <span>Model:02</span>}
                      {c.id === "ko" && <span>EP-133</span>}
                      {c.id === "deluge" && <span>Community 1.3</span>}
                    </h2>
                    <div className="lesson-count" id={c.id + "-lessons"}>
                      {complete ? <Check size={15} /> : <BookOpen size={15} />}
                      {done ? done + " of " : ""}
                      {total} lessons
                    </div>
                  </div>
                  <span className="course-action">
                    <span>
                      {action}
                      {started && !complete && (
                        <span className="resume-number">
                          {" "}
                          lesson {index + 1}
                        </span>
                      )}
                    </span>
                    <ArrowRight size={17} />
                  </span>
                </a>
                <button
                  className="listen"
                  aria-label={(playing ? "Stop" : "Preview") + " " + c.song}
                  onClick={() => player.play("song", score(c))}
                >
                  <span className="play-disc">
                    {playing ? (
                      <Square size={13} fill="currentColor" />
                    ) : (
                      <Play size={16} fill="currentColor" />
                    )}
                  </span>
                  <span className="listen-label">
                    <strong>{c.song}</strong>
                    <small>
                      {c.genre} <b>·</b> {c.tempo} BPM
                    </small>
                  </span>
                  <span className="beat-strip-cover">
                    <BeatStrip course={c} />
                    {playing && (
                      <span
                        style={{
                          clipPath:
                            "inset(0 " + 100 * (1 - elapsed / steps) + "% 0 0)",
                        }}
                      >
                        <BeatStrip course={c} />
                      </span>
                    )}
                  </span>
                  <span className="duration">
                    {clock(
                      playing
                        ? (elapsed * 15) / c.tempo
                        : Math.round((steps * 15) / c.tempo),
                    )}
                  </span>
                </button>
              </article>
            );
          })}
        </div>
        <p className="chooser-hint">
          <Headphones size={15} /> Preview with headphones. Your progress saves
          in this browser.
        </p>
      </main>
    </div>
  );
}
