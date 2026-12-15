import { useSketchCursor } from "./SketchPad";
import { emptySketch, sketchMix, type Sketch } from "./sketch";
import type { M8Panel } from "./Device";
import { MusicSession } from "./Music";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import {
  AudioLines,
  BookOpen,
  NotebookPen,
  ArrowLeft,
  ArrowRight,
  Search,
  Settings2,
  X,
  Menu,
  ChevronDown,
  ChevronRight,
  Bookmark,
  CircleCheck,
  Clock3,
  Lightbulb,
  Check,
  ExternalLink,
  Volume2,
  Play,
  Square,
  GraduationCap,
  PanelLeftClose,
  PanelLeftOpen,
  StickyNote,
  FileText,
  Keyboard,
  Settings,
  Sparkles,
  SlidersHorizontal,
  Layers3,
  LayoutGrid,
  Drum,
  Piano,
  Radio,
  ListMusic,
  Waves,
  CassetteTape,
} from "lucide-react";

import "@fontsource/ibm-plex-mono/latin-500.css";
import "@fontsource/ibm-plex-mono/latin-600.css";
import "@fontsource/orbitron/latin-900.css";
import { usePlayer, type Player } from "./audio";
import { pageLink } from "./course";
import {
  catalog,
  type Course,
  prefix,
  score,
  isOriginalSketch,
} from "./library";
import {
  CourseList,
  SessionPanel,
  Workshop,
  Index,
  Guides,
  Sequence,
} from "./Sessions";
import { Harmony } from "./Harmony";
import { Device, Keys } from "./Device";
import { PartPlayer, Practice } from "./practice";
import { Reference, reference, Sources } from "./reference";
import { Chords } from "./Chords";

import markUrl from "./mark.svg?inline";
import "./styles.css";
import "./sessions.css";
import { CourseChooser } from "./CourseChooser";

type Page = "Learn" | "Playground" | "Reference" | "Notebook";
type Popup =
  | "courses"
  | "search"
  | "settings"
  | "note"
  | "zoom"
  | "sources"
  | "complete"
  | "shortcuts"
  | null;
const pages: Page[] = ["Learn", "Playground", "Reference", "Notebook"];
const navIcons = [GraduationCap, AudioLines, BookOpen, NotebookPen];
const icons = [
  Layers3,
  Drum,
  Piano,
  Waves,
  ListMusic,
  SlidersHorizontal,
  CassetteTape,
  Radio,
];
const chapterColors = [
  "#70edcf",
  "#fb91ad",
  "#b49aff",
  "#7fbbff",
  "#ffb977",
  "#e995fa",
  "#6fe3ec",
  "#fcdd8d",
];
type Dict<T> = Record<number, T>;
const Active = createContext(catalog[0]);
function useStored<T>(key: string, defaultValue: T, enabled = true) {
  const active = useContext(Active);
  const storageKey =
    prefix(["volume", "largeType"].includes(key) ? "m8" : active.id) + key;
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = enabled ? localStorage.getItem(storageKey) : null;
      if (saved !== null) return JSON.parse(saved) as T;
    } catch {}
    return defaultValue;
  });
  useEffect(() => {
    try {
      if (enabled) localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      window.dispatchEvent(new Event("storage-failed"));
    }
  }, [value, storageKey, enabled]);
  return [value, setValue] as const;
}
const pad = (n: number) => String(n).padStart(2, "0");
const fmt = (n: number) => Math.floor(n / 60) + ":" + pad(Math.floor(n) % 60);
const toggle = (list: number[], n: number) =>
  list.includes(n) ? list.filter((v) => n !== v) : [...list, n];
const waves = Array.from({ length: 59 }, (_, i) =>
  Math.round(
    3 +
      Math.abs(
        Math.sin(i * 0.41) +
          0.65 * Math.cos(i * 0.68) +
          0.6 * Math.sin(i * 5.6),
      ) *
        10,
  ),
);
function Hero({
  player,
  project,
  answer,
  solo,
}: {
  player: Player;
  project?: Sketch;
  answer: boolean;
  solo: boolean;
}) {
  const c = useContext(Active),
    tempo = project?.tempo ?? c.tempo,
    dt = 15 / tempo,
    songLength = (project ? 1 : c.arrangement.length) * 64 * dt;
  const playing = player.mode === (project ? "draft" : "song");
  const playTime = (project ? player.step % 64 : player.step) * dt;
  return (
    <section className={"banner " + c.id + " " + (playing ? "listening" : "")}>
      <div className={"banner-info" + (project ? " personal" : "")}>
        <div className="tag">
          <span className="eq-icon">
            {[6, 11, 17, 9, 13, 6].map((h, i) => (
              <i key={i} style={{ height: h }} />
            ))}
          </span>
          <span className="context-instrument">{c.name} ·</span>
          {project ? "Independent project" : "Guided project"}
        </div>
        <div className="song-name">
          {project ? project.name.trim() || "Your own single" : c.song}
        </div>
        <div className="meta">
          {project ? (answer ? "Section B" : "Section A") : c.genre} <i />{" "}
          {tempo} BPM <i /> {c.key}
        </div>
        <div className="preview">
          <button
            onClick={() =>
              project
                ? player.play("draft", sketchMix(project, solo, answer))
                : player.play("song", score(c))
            }
          >
            <span>
              {playing ? (
                <Square size={12} fill="currentColor" />
              ) : (
                <Play size={14} fill="currentColor" />
              )}
            </span>
            {playing
              ? "Stop preview"
              : project
                ? "Preview sketch"
                : "Preview song"}
          </button>
          <div className="waveform" aria-hidden>
            {waves.map((height, i) => (
              <i
                key={i}
                style={{ height }}
                className={
                  playing && playTime / songLength >= i / waves.length
                    ? "played"
                    : ""
                }
              />
            ))}
          </div>
          <span>{fmt(playing ? playTime : Math.round(songLength))}</span>
        </div>
      </div>
    </section>
  );
}
function Copy({ children }: { children: string }) {
  return (
    <>
      {children
        .split("**")
        .map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}
    </>
  );
}
function Modal({
  close,
  children,
  title,
}: {
  close: () => void;
  children: ReactNode;
  title: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    d.querySelector<HTMLElement>('input[type="search"], textarea')?.focus();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-label={title || "Expanded diagram"}
      className={title ? "modal" : "modal expanded"}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div>
        {title && (
          <div className="modal-title">
            <h2>{title}</h2>
            <button aria-label="Close" className="icon-btn" onClick={close}>
              <X size={19} />
            </button>
          </div>
        )}
        {children}
      </div>
    </dialog>
  );
}
function SearchPanel({
  open,
  showRef,
}: {
  open: (id: number, n?: number) => void;
  showRef: (tab: number) => void;
}) {
  const { lessons, chapters, id } = useContext(Active);
  const [q, setQ] = useState("");
  const found = (s: string) =>
    q
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .every((word) => s.toLowerCase().includes(word));
  const matches = lessons
    .map((l, id) => ({
      l,
      id,
      n: l.steps.findIndex((s) =>
        found(
          [
            chapters[l.group].title,
            l.title,
            l.goal,
            s.body,
            s.title,
            s.tip,
            s.keys,
            s.view,
            s.example?.join(" "),
          ].join(" "),
        ),
      ),
    }))
    .filter(({ l, n }) => n >= 0 || found(l.title + " " + l.goal));
  const entries =
    id !== "m8" ? [] : reference.filter((row) => found(row.join(" ")));
  return (
    <div className="search-results">
      <label className="filter">
        <Search size={18} />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Find a lesson, shortcut, or effect…"
        />
      </label>
      <div className="results">
        {!q && (
          <button onClick={() => showRef(0)}>
            <Keyboard size={17} />
            All shortcuts <ChevronRight size={16} />
          </button>
        )}
        {matches.map(({ l, id, n }) => (
          <button
            key={id}
            onClick={() =>
              open(id, found(l.title + " " + l.goal) ? undefined : n)
            }
          >
            <span className="mono">{pad(id + 1)}</span>
            <div>
              {l.title}
              <small>
                {n >= 0 && q ? l.steps[n].title : chapters[l.group].title}
              </small>
            </div>
            <ChevronRight size={16} />
          </button>
        ))}
        {entries.map(([name, key, body, page]) => (
          <details key={name}>
            <summary>
              {name} · {key}
            </summary>
            <p>
              {body}{" "}
              <a href={pageLink(page)} target="_blank" rel="noreferrer">
                Manual p. {page} ↗
              </a>
            </p>
          </details>
        ))}
        {!entries.length && !matches.length && (
          <p>No matches. Try “bass”, “copy” or “ARP”.</p>
        )}
      </div>
    </div>
  );
}
function App() {
  const c = useContext(Active),
    { lessons, chapters, grid: pattern, progression: startingChords } = c,
    usesSessionPanel = c.id !== "m8";
  const [current, select] = useStored("lesson", 0);
  const [progress, mark] = useStored<Dict<number>>("step", {});
  const [done, complete] = useStored<number[]>("complete", []);
  const [saved, save] = useStored<number[]>("saved", []);
  const [notes, write] = useStored<Dict<string>>("notes", {});
  const [grid, setGrid] = useStored("pattern", pattern);
  const [chords, setChords] = useStored("progression", startingChords);
  useEffect(() => {
    if (c.id !== "field" && c.id !== "ko") return;
    try {
      const marker = prefix(c.id) + "sketch-2.1";
      if (localStorage.getItem(marker)) return;
      if (isOriginalSketch(c, grid, chords)) {
        setGrid(c.grid);
        setChords(c.progression);
      }
      localStorage.setItem(marker, "1");
    } catch {
      window.dispatchEvent(new Event("storage-failed"));
    }
  }, [c, grid, chords]);
  const cursor = useSketchCursor();
  const [draft, saveDraft] = useStored(
    "sketch",
    emptySketch,
    !usesSessionPanel,
  );
  const [zoomM8, setZoomM8] = useState<M8Panel>("M8");
  const [volume, setVolume] = useStored("volume", 0.55);
  const [large, setLarge] = useStored("largeType", false);
  const screen = useStored("sevenSegment", false, c.id === "deluge");
  const [zoomBar, setZoomBar] = useState(0);
  const [zoomMusic, setZoomMusic] =
    useState<import("./Sessions").PanelView>("hardware");
  const [popup, show] = useState<Popup>(null);
  const [tab, setTab] = useState(0);
  const [page, setPage] = useState<Page>("Learn");
  const [collapsed, collapse] = useState(false);
  const [drawer, showDrawer] = useState(false);
  const [storageFailed, fail] = useState(() => {
    try {
      return !window.localStorage;
    } catch {
      return true;
    }
  });
  const lesson = lessons[current];
  const n = progress[current] || 0;
  const step = lesson.steps[n];
  const source = step.source ?? lesson.link;
  const [unfolded, unfold] = useState<number[]>([lesson.group]);
  const percent = Math.round((100 * done.length) / lessons.length);
  const player = usePlayer(volume);
  const last = n === lesson.steps.length - 1;
  const previous = () => {
    if (n) move(n - 1);
    else if (current) open(current - 1, lessons[current - 1].steps.length - 1);
  };
  function move(to: number) {
    if (
      player.mode === "lesson" ||
      player.mode === "draft" ||
      player.mode === "ear" ||
      player.mode === "chords"
    )
      player.stop();
    mark({ ...progress, [current]: to });
  }
  function navigate(where: Page) {
    if (where !== page) player.stop();
    setPage(where);
    show(null);
    showDrawer(false);
    window.scrollTo(0, 0);
  }
  function open(id: number, index?: number) {
    if (
      player.mode === "lesson" ||
      player.mode === "draft" ||
      player.mode === "ear" ||
      player.mode === "chords"
    )
      player.stop();
    if (index !== undefined) mark({ ...progress, [id]: index });
    select(id);
    navigate("Learn");
    if (!unfolded.includes(lessons[id].group)) unfold([lessons[id].group]);
  }
  function next() {
    if (!last) {
      move(n + 1);
      return;
    }
    if (!done.includes(current)) complete([...done, current]);
    if (
      current === lessons.length - 1 ||
      lesson.title === "Render Night Drive" ||
      (usesSessionPanel &&
        lesson.group === 3 &&
        lessons[current + 1]?.group === 4)
    ) {
      player.stop();
      show("complete");
      return;
    }
    open(current + 1, done.includes(current + 1) ? 0 : undefined);
  }
  function showRef(i: number) {
    setTab(i);
    navigate("Reference");
  }
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (e.key === "Escape") showDrawer(false);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show("search");
        return;
      }
      if (
        popup ||
        drawer ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)
      )
        return;
      if (e.key === "?") show("shortcuts");
      if (e.key === "/") {
        e.preventDefault();
        show("search");
      }
      if (page === "Learn") {
        if (e.key === "ArrowRight" && !e.repeat) {
          e.preventDefault();
          next();
        }
        if (e.key === "ArrowLeft" && !e.repeat) {
          e.preventDefault();
          previous();
        }
        if (e.key === "b") save(toggle(saved, current));
        if (e.key === "n") {
          e.preventDefault();
          show("note");
        }
      }
    }
    const warning = () => fail(true);
    window.addEventListener("keydown", keys);
    window.addEventListener("storage-failed", warning);
    return () => {
      window.removeEventListener("keydown", keys);
      window.removeEventListener("storage-failed", warning);
    };
  });
  useEffect(() => {
    document
      .querySelector(".lesson-link.active")
      ?.scrollIntoView({ block: "nearest" });
  }, [current, page, drawer, collapsed]);
  const noteEditor = (
    <>
      <p className="note-label">
        {pad(current + 1)} · {lesson.title}
      </p>
      <textarea
        aria-label="Lesson notes"
        placeholder="Jot down a setting, an idea, or what you heard…"
        value={notes[current] || ""}
        onChange={(e) => write({ ...notes, [current]: e.target.value })}
      />
      <div className="note-footer">
        <span>
          {storageFailed ? "Storage unavailable" : "Saved on this browser"}
        </span>
        <button className="primary" onClick={() => show(null)}>
          Done <Check size={16} />
        </button>
      </div>
    </>
  );
  const isLearn = page === "Learn";
  const side = (
    <aside>
      <div className="course-progress">
        <div>
          <b>Course progress</b>
          <span>{percent}%</span>
        </div>
        <progress
          max={lessons.length}
          value={done.length}
          aria-label="Course progress"
        />
        <small>
          {done.length} of {lessons.length} lessons complete
        </small>
      </div>
      <div className="outline">
        {chapters.map((chapter, i) => {
          const Icon = icons[i % icons.length],
            expanded = unfolded.includes(i);
          return (
            <div key={i} className={"chapter " + (expanded ? "open" : "")}>
              <button
                className="chapter-btn"
                aria-expanded={expanded}
                onClick={() => unfold(toggle(unfolded, i))}
              >
                <Icon
                  size={19}
                  color={chapterColors[i % chapterColors.length]}
                  strokeWidth={1.9}
                />
                {chapter.title}
                {chapter.lessons.every((l) =>
                  done.some((id) => lessons[id].title === l.title),
                ) && <Check size={14} />}
                <ChevronDown size={16} />
              </button>
              {expanded && (
                <div className="lesson-links">
                  {lessons.map(
                    (l, id) =>
                      l.group === i && (
                        <button
                          key={id}
                          aria-current={current === id ? "step" : undefined}
                          className={
                            "lesson-link " + (current === id ? "active" : "")
                          }
                          onClick={() =>
                            open(id, done.includes(id) ? 0 : undefined)
                          }
                        >
                          {done.includes(id) ? (
                            <CircleCheck size={16} />
                          ) : (
                            <i />
                          )}
                          <span>{l.title}</span>
                          {saved.includes(id) && (
                            <Bookmark size={12} fill="currentColor" />
                          )}
                        </button>
                      ),
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="rail-foot">
        <button onClick={() => show("shortcuts")}>
          <Keyboard size={17} />
          Keyboard shortcuts<kbd>?</kbd>
        </button>
        <button onClick={() => show("sources")}>
          <FileText size={16} />
          Manual & firmware
          <ExternalLink size={14} />
        </button>
      </div>
    </aside>
  );
  return (
    <div
      className={
        (collapsed || !isLearn ? "hide-sidebar " : "") +
        (drawer ? "drawer " : "") +
        (large ? "large-type" : "")
      }
    >
      <header>
        <div className="brand-zone">
          {isLearn && (
            <button
              className="icon-btn mobile-menu"
              aria-label="Course outline"
              onClick={() => showDrawer(!drawer)}
            >
              {drawer ? <X size={21} /> : <Menu size={21} />}
            </button>
          )}
          <a
            className="brand"
            href="#"
            aria-label="Pocket Tracks home"
            title="Course library"
          >
            <img src={markUrl} alt="" />
            <span>Pocket Tracks</span>
          </a>
          {isLearn && (
            <button
              aria-label="Toggle sidebar"
              title="Toggle sidebar"
              className="icon-btn collapse"
              onClick={() => collapse(!collapsed)}
            >
              {collapsed ? (
                <PanelLeftOpen size={17} />
              ) : (
                <PanelLeftClose size={17} />
              )}
            </button>
          )}
        </div>
        <nav>
          {pages.map((p, i) => {
            const Icon = navIcons[i];
            return (
              <button
                key={p}
                onClick={() => navigate(p)}
                className={page === p ? "chosen" : ""}
              >
                <Icon size={18} strokeWidth={1.9} />
                {p}
              </button>
            );
          })}
        </nav>
        <div className="utilities">
          <button
            className="switcher"
            aria-label="Switch course"
            title={"Switch course · " + c.name}
            aria-haspopup="dialog"
            onClick={() => {
              showDrawer(false);
              show("courses");
            }}
          >
            <LayoutGrid size={16} />
            Switch course
            <span>{c.id === "m8" ? "M8" : c.name}</span>
            <ChevronDown size={15} />
          </button>
          <button
            className="quick-search"
            aria-label="Search"
            onClick={() => show("search")}
          >
            <Search size={16} />
            <span>Search</span>
            <kbd>⌘ K</kbd>
          </button>
          <button
            className="icon-btn"
            aria-label="Settings"
            title="Settings"
            onClick={() => show("settings")}
          >
            <Settings size={20} />
          </button>
        </div>
      </header>
      {isLearn && side}
      {drawer && (
        <button
          aria-label="Close navigation"
          className="shade"
          onClick={() => showDrawer(false)}
        />
      )}
      <main>
        {isLearn ? (
          <div className="workspace">
            <Hero
              player={player}
              project={
                !usesSessionPanel && lesson.group === chapters.length - 1
                  ? draft
                  : undefined
              }
              answer={cursor.answer}
              solo={cursor.solo}
            />
            <div className="study">
              <article>
                <div className="label-line">
                  <span className="eyebrow">Lesson {pad(current + 1)}</span>
                  <span className="dot" /> <Clock3 size={14} />
                  {lesson.minutes} min
                  <div>
                    <button
                      className={"icon-btn " + (notes[current] ? "accent" : "")}
                      aria-label="Lesson notes"
                      title="Lesson notes"
                      onClick={() => show("note")}
                    >
                      <StickyNote size={18} />
                    </button>
                    <button
                      className="icon-btn"
                      title={
                        saved.includes(current)
                          ? "Remove bookmark"
                          : "Bookmark lesson"
                      }
                      aria-label="Bookmark lesson"
                      aria-pressed={saved.includes(current)}
                      onClick={() => save(toggle(saved, current))}
                    >
                      <Bookmark
                        size={18}
                        fill={saved.includes(current) ? "currentColor" : "none"}
                      />
                    </button>
                  </div>
                </div>
                <h1>{lesson.title}</h1>
                <p className="goal">{lesson.goal}</p>
                <div className="reading" key={current + "-" + n}>
                  <div className="stepper">
                    <span>
                      Step {n + 1} of {lesson.steps.length}
                    </span>
                    <div>
                      {lesson.steps.map((s, i) => (
                        <button
                          key={i}
                          title={s.title}
                          aria-label={"Step " + (i + 1) + " " + s.title}
                          aria-current={i === n ? "step" : undefined}
                          className={i <= n ? "filled" : ""}
                          onClick={() => move(i)}
                        />
                      ))}
                    </div>
                  </div>
                  <h2>{step.title}</h2>
                  <p>
                    <Copy>{step.body}</Copy>
                  </p>
                  {usesSessionPanel ? (
                    <Sequence value={step.keys} />
                  ) : (
                    step.keys && <Keys value={step.keys} />
                  )}
                  <div className="callout">
                    <Lightbulb size={19} />
                    <div>
                      <Copy>{step.tip}</Copy>
                    </div>
                  </div>
                </div>
                <div className="next-row">
                  <button
                    className="secondary"
                    disabled={!current && !n}
                    onClick={previous}
                  >
                    <ArrowLeft size={17} /> Back
                  </button>
                  <button className="primary" onClick={next}>
                    {last
                      ? done.includes(current)
                        ? "Continue"
                        : "Complete lesson"
                      : "Next step"}
                    {last ? <Check size={17} /> : <ArrowRight size={17} />}
                  </button>
                </div>
                {step.view !== "Harmony" && lesson.track !== undefined && (
                  <PartPlayer
                    key={"part-" + current + "-" + n}
                    track={step.focus === "register" ? 5 : lesson.track}
                    player={player}
                    open={() => navigate("Playground")}
                  />
                )}
                <div className="citations">
                  <BookOpen size={14} /> Manual{" "}
                  {source && (
                    <a href={source} target="_blank" rel="noreferrer">
                      {c.id === "mpc"
                        ? source.includes("#page=")
                          ? "p. " + (Number(source.split("#page=")[1]) - 12)
                          : "OS addenda"
                        : c.id === "deluge"
                          ? source
                              .split("#")[0]
                              .split("/")
                              .filter(Boolean)
                              .pop()
                              ?.replaceAll("_", " ")
                          : c.id === "field" || c.id === "digitakt"
                            ? "p. " + source.split("=")[1]
                            : usesSessionPanel
                              ? source.split("/").pop()?.replaceAll("-", " ")
                              : "Firmware notes"}{" "}
                      ↗
                    </a>
                  )}
                  {(step.pages ?? lesson.pages).map((p) => (
                    <a
                      key={p}
                      href={pageLink(p)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      p. {p}
                    </a>
                  ))}
                  {done.includes(current) && (
                    <button onClick={() => complete(toggle(done, current))}>
                      Mark incomplete
                    </button>
                  )}
                </div>
              </article>
              {usesSessionPanel ? (
                <SessionPanel
                  key={current + "-" + n}
                  c={c}
                  step={step}
                  player={player}
                  screen={screen}
                  zoom={(music, bar) => {
                    setZoomBar(bar);
                    setZoomMusic(music);
                    show("zoom");
                  }}
                />
              ) : step.view === "Harmony" ? (
                <Harmony
                  key={current + "-" + n}
                  player={player}
                  focus={step.focus}
                />
              ) : step.view === "Chords" ? (
                <Chords player={player} chords={chords} setChords={setChords} />
              ) : (
                <Device
                  key={current + "-" + n}
                  step={step}
                  track={lesson.track}
                  {...{ draft, saveDraft, player, cursor }}
                  zoom={(tab) => {
                    setZoomM8(tab);
                    show("zoom");
                  }}
                />
              )}
            </div>
          </div>
        ) : page === "Playground" ? (
          usesSessionPanel ? (
            <Workshop {...{ c, grid, setGrid, chords, setChords, player }} />
          ) : (
            <Practice
              player={player}
              chords={chords}
              setChords={setChords}
              grid={grid}
              setGrid={setGrid}
            />
          )
        ) : page === "Reference" ? (
          usesSessionPanel ? (
            <Index c={c} open={open} />
          ) : (
            <Reference key={tab} initial={tab} open={open} />
          )
        ) : (
          <div className="subpage notebook">
            <div className="eyebrow">{c.song}</div>
            <h1>Notebook</h1>
            <p>
              Bookmarks and lesson notes save automatically in this browser.
            </p>
            <button className="primary" onClick={() => show("note")}>
              <NotebookPen size={16} />
              Write a note for lesson {pad(current + 1)}
            </button>
            {!saved.length && !Object.values(notes).some(Boolean) && (
              <div className="panel empty">
                <Bookmark size={26} />
                <h3>Your first idea goes here</h3>
                <p>
                  Use the bookmark or note icon next to any lesson to keep it
                  here.
                </p>
              </div>
            )}
            {lessons.map(
              (l, id) =>
                (notes[id] || saved.includes(id)) && (
                  <div className="panel note-card" key={id}>
                    <div>
                      <button onClick={() => open(id)}>
                        {pad(id + 1)} · {l.title}
                        <ChevronRight size={16} />
                      </button>
                      <button
                        aria-label="Bookmark"
                        aria-pressed={saved.includes(id)}
                        className="icon-btn"
                        onClick={() => save(toggle(saved, id))}
                      >
                        <Bookmark
                          size={18}
                          fill={saved.includes(id) ? "currentColor" : "none"}
                        />
                      </button>
                    </div>
                    <textarea
                      aria-label={"Notes for " + l.title}
                      value={notes[id] || ""}
                      placeholder="Add your thoughts…"
                      onChange={(e) =>
                        write({ ...notes, [id]: e.target.value })
                      }
                    />
                  </div>
                ),
            )}
          </div>
        )}
      </main>
      {(player.error || storageFailed) && (
        <div role="alert">
          {player.error ||
            "Storage unavailable. Changes will last until reload."}
        </div>
      )}
      {popup && (
        <Modal
          title={
            {
              courses: "Switch course",
              search: "Search " + c.name,
              settings: "Trainer settings",
              note: "Lesson notes",
              zoom: "",
              sources: "Manual & firmware",
              complete: "",
              shortcuts: "Keyboard shortcuts",
            }[popup]
          }
          close={() => show(null)}
        >
          {popup === "courses" ? (
            <CourseList active={c} close={() => show(null)} />
          ) : popup === "zoom" ? (
            usesSessionPanel ? (
              <SessionPanel
                startMusic={zoomMusic}
                screen={screen}
                startBar={zoomBar}
                c={c}
                step={step}
                player={player}
                zoom={() => show(null)}
                expanded
              />
            ) : (
              <Device
                step={step}
                track={lesson.track}
                {...{ draft, saveDraft, player, cursor }}
                startPanel={zoomM8}
                expanded
                zoom={() => show(null)}
              />
            )
          ) : popup === "note" ? (
            noteEditor
          ) : popup === "sources" ? (
            usesSessionPanel ? (
              <Guides c={c} />
            ) : (
              <Sources />
            )
          ) : popup === "settings" ? (
            <div className="settings">
              <label>
                <Volume2 size={18} />
                Preview volume{" "}
                <input
                  type="range"
                  min="0"
                  max="1"
                  step=".01"
                  value={volume}
                  onChange={(e) => setVolume(+e.target.value)}
                />
              </label>
              <label>
                <Settings2 size={18} />
                Larger lesson text{" "}
                <input
                  type="checkbox"
                  checked={large}
                  onChange={() => setLarge(!large)}
                />
              </label>
              <p>
                Follow along on your {usesSessionPanel ? c.name : "M8 Model:02"}
                . The diagram illustrates each step. Audio is synthesized in
                your browser and approximates the arrangement. Nothing is sent
                to your instrument.
              </p>
              <button className="soft" onClick={() => show("sources")}>
                Manual & firmware <ChevronRight size={15} />
              </button>
            </div>
          ) : popup === "search" ? (
            <SearchPanel open={open} showRef={showRef} />
          ) : popup === "shortcuts" ? (
            <div className="shortcuts">
              {[
                ["Previous / next step", "← / →"],
                ["Search", "⌘ K or /"],
                ["Bookmark lesson", "B"],
                ["Write a note", "N"],
                ["Trainer shortcuts", "?"],
                ["Close dialog", "Esc"],
              ].map(([name, keys]) => (
                <div key={name}>
                  {name}
                  <kbd>{keys}</kbd>
                </div>
              ))}
              <button className="soft" onClick={() => showRef(0)}>
                See {c.name} controls <ArrowRight size={15} />
              </button>
            </div>
          ) : (
            <div className="congrats">
              <Sparkles size={30} />
              <h2>
                {current === lessons.length - 1
                  ? usesSessionPanel
                    ? "Keep creating"
                    : "Your own single"
                  : c.song + " is yours"}
              </h2>
              <p>
                {done.length} of {lessons.length} lessons complete.{" "}
                {current === lessons.length - 1
                  ? !usesSessionPanel
                    ? "Keep the render and bundle together. Visit your Notebook for the decisions you want to carry into the next track."
                    : "Revisit your bookmarked ideas and take one into a new song."
                  : "Your first arrangement has a beginning, a lift and a landing. Explore the extra studio sessions for your next song."}
              </p>
              <button
                className="primary"
                onClick={() =>
                  current === lessons.length - 1
                    ? navigate("Notebook")
                    : open(current + 1)
                }
              >
                {current === lessons.length - 1
                  ? "Notebook"
                  : usesSessionPanel
                    ? "Try a remix"
                    : "Explore sound design"}
                <ArrowRight size={16} />
              </button>
              <button className="soft" onClick={() => show(null)}>
                Stay here
              </button>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
function currentCourse() {
  return catalog.find((item) => item.id === location.hash.slice(1));
}
function Home() {
  const [volume, setVolume] = useStored("volume", 0.55);
  return <CourseChooser volume={volume} setVolume={setVolume} />;
}
function Library() {
  const [course, choose] = useState(currentCourse);
  useEffect(() => {
    const update = () => {
      choose(currentCourse());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  useEffect(() => {
    if (!course) {
      document.title = "Pocket Tracks · Choose your course";
      return;
    }
    document.title = course.song + " · " + course.name + " · Pocket Tracks";
    try {
      localStorage.setItem("pocket-tracks:last", course.id);
    } catch {}
  }, [course]);
  if (!course) return <Home />;
  return (
    <Active.Provider value={course}>
      <MusicSession key={course.id}>
        <App />
      </MusicSession>
    </Active.Provider>
  );
}
createRoot(document.getElementById("root")!).render(<Library />);
