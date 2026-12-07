import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  AudioLines,
  BookOpen,
  BookOpenCheck,
  Check,
  ChevronRight,
  Compass,
  Crosshair,
  Flag,
  Layers3,
  Map as MapIcon,
  MapPin,
  Menu,
  Mountain,
  NotebookPen,
  Play,
  Tent,
  VolumeX,
} from 'lucide-react';
import { Dialog } from '../components/Common';
import { chapters } from './data';
import { FieldAudio } from './audio';
import { blankEntry, completedCount, readWildSave, SAVE_KEY, type Entry } from './save';
import { chapterLabel, type Chapter } from './types';
import { renderLandscape } from './world.js';
import Expedition from './Expedition';
import { activityTitle } from './FieldActivity';
import './wild.css';

type Screen = 'base' | 'chapters' | 'journal' | 'play';
const thumbName = (ch: Chapter) =>
  chapterLabel(ch.number) + ' · ' + (ch.number === 19 ? ch.place : ch.title);
const summary = (e?: Entry) =>
  e?.best != null ? 'Filed · ' + e.best + '/3 best' : e ? 'In progress' : 'Unexplored';

function Landscape({ chapter }: { chapter: Chapter }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let seen = false;
    const paint = () => {
      if (seen && el.clientWidth > 0) renderLandscape(el, chapter.scene);
    };
    const observer = new IntersectionObserver(([item]) => {
      if (item.isIntersecting) {
        seen = true;
        paint();
        observer.disconnect();
      }
    });
    const resize = new ResizeObserver(paint);
    observer.observe(el);
    resize.observe(el);
    return () => {
      observer.disconnect();
      resize.disconnect();
    };
  }, [chapter]);
  return <canvas className="wild-mini-art" ref={ref} aria-hidden="true" />;
}

function ChapterCard({ ch, entry, open }: { ch: Chapter; entry?: Entry; open: () => void }) {
  return (
    <button className="wild-chapter-card" aria-label={thumbName(ch)} onClick={open}>
      <div className={'wild-card-art theme-' + ch.scene}>
        <Landscape chapter={ch} />
        <span className="wild-chapter-num">
          {ch.number === 19 ? 'EP' : String(ch.number).padStart(2, '0')}
        </span>
      </div>
      <div className="wild-card-copy">
        <span className="wild-label">{chapterLabel(ch.number)}</span>
        <h3>{ch.title}</h3>
        <span className="wild-card-place">
          <MapPin size={13} />
          {ch.place}
        </span>
        <div className="wild-card-status">
          {entry?.best != null ? <BookOpenCheck size={15} /> : <Compass size={15} />}{' '}
          {summary(entry)}
          <Play size={13} />
        </div>
      </div>
    </button>
  );
}

export default function WildCampaign() {
  const [save, setSave] = useState(() => readWildSave());
  const [screen, setScreen] = useState<Screen>('base');
  const [mobile, setMobile] = useState(false);
  const [notes, setNotes] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [filter, setFilter] = useState('All chapters');
  const audio = useRef(new FieldAudio());
  const heading = useRef<HTMLHeadingElement>(null);
  const count = completedCount(save);
  const current = chapters[save.current - 1];
  const entry = save.entries[save.current] ?? blankEntry();
  const found = Object.values(save.entries).reduce((n, e) => n + e.found.length, 0);
  const activities = Object.values(save.entries).filter((e) => e.activity).length;
  let lead = save.current;
  if (entry.page === 'result' && count < chapters.length)
    lead =
      chapters.find((c) => c.number > lead && save.entries[c.number]?.best == null)?.number ??
      chapters.find((c) => save.entries[c.number]?.best == null)!.number;
  // Apply changes to the latest stored expedition so a second tab can study a different chapter.
  function persist(change: (previous: typeof save) => typeof save) {
    let previous = save;
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw && !storageError) previous = readWildSave(raw);
    } catch {
      /* Preserve the active in-memory session. */
    }
    const next = change({ ...previous, current: save.current });
    setSave(next);
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 1, ...next }));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }
  useEffect(() => {
    const player = audio.current;
    return () => player.stop();
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [screen]);
  function go(s: Screen) {
    setMobile(false);
    setScreen(s);
  }
  function open(n: number) {
    if (save.sound) void audio.current.enable();
    persist((s) => ({
      ...s,
      current: n,
      entries: { ...s.entries, [n]: s.entries[n] ?? blankEntry() },
    }));
    go('play');
  }
  function update(patch: Partial<Entry>) {
    persist((s) => ({
      ...s,
      entries: {
        ...s.entries,
        [s.current]: {
          ...(s.entries[s.current] ?? blankEntry()),
          ...patch,
          ...(patch.found
            ? { found: [...new Set([...(s.entries[s.current]?.found ?? []), ...patch.found])] }
            : {}),
          ...(patch.best != null
            ? { best: Math.max(s.entries[s.current]?.best ?? 0, patch.best) }
            : {}),
        },
      },
    }));
  }
  function sound() {
    if (save.sound) audio.current.stop();
    else void audio.current.enable();
    persist((s) => ({ ...s, sound: !save.sound }));
  }
  const route = chapters.filter(
    (c) =>
      filter === 'All chapters' ||
      (filter === 'Filed'
        ? save.entries[c.number]?.best != null
        : save.entries[c.number]?.best == null),
  );
  const upcoming = [...chapters.slice(lead - 1), ...chapters.slice(0, lead - 1)].slice(0, 3);
  return (
    <main className="wild-app">
      <header className="wild-top">
        <div className="wild-top-inner">
          <button
            className="wild-brand"
            onClick={() => go('base')}
            aria-label="Into the Wild basecamp"
          >
            <span className="wild-emblem">
              <Mountain size={25} />
            </span>
            <span>
              TRAILHEAD<small>DC ELA III</small>
            </span>
          </button>
          <nav className={mobile ? 'expanded' : ''} aria-label="Expedition navigation">
            {(
              [
                ['base', 'Basecamp', Tent],
                ['chapters', 'Chapters', MapIcon],
                ['journal', 'Field journal', BookOpen],
              ] as const
            ).map(([s, t, Icon]) => (
              <button
                key={s}
                aria-current={screen === s ? 'page' : undefined}
                onClick={() => go(s)}
              >
                <Icon size={16} />
                {t}
              </button>
            ))}
          </nav>
          <div className="wild-top-tools">
            <button
              className="wild-sound"
              onClick={sound}
              aria-label={save.sound ? 'Mute sound' : 'Enable sound'}
              aria-pressed={save.sound}
            >
              {save.sound ? <AudioLines size={18} /> : <VolumeX size={18} />}
            </button>
            <a className="wild-course" href="#course">
              <span>ELA III collection</span> <ArrowUpRight size={15} />
            </a>
            <button
              className="wild-menu"
              aria-label="Toggle expedition navigation"
              aria-expanded={mobile}
              onClick={() => setMobile(!mobile)}
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>
      {storageError && (
        <p className="wild-storage" role="status">
          Browser storage is unavailable. This session will keep your field notes until you leave.
        </p>
      )}
      {screen === 'base' && (
        <>
          <section className="wild-hero">
            <img
              className="wild-keyart"
              src={import.meta.env.BASE_URL + 'wild/stampede.webp'}
              alt="Illustration of an old bus in an Alaskan river valley at sunrise"
            />
            <div className="wild-hero-shade" />
            <div className="wild-wrap wild-hero-inner">
              <div className="wild-hero-copy">
                <div className="wild-hero-label">
                  <i /> A literary expedition
                </div>
                <h1 tabIndex={-1} ref={heading} aria-label="Into the Wild">
                  INTO THE
                  <br />
                  WILD<span>.</span>
                </h1>
                <div className="wild-byline">
                  Based on the book by <b>Jon Krakauer</b>
                </div>
                <p>
                  Follow Chris McCandless from the open road to the Alaskan interior. Piece together
                  his story through the people and evidence he left behind.
                </p>
                <div className="wild-actions">
                  <button className="wild-primary" onClick={() => open(lead)}>
                    <Play size={16} fill="currentColor" />
                    {Object.keys(save.entries).length ? 'Resume expedition' : 'Begin expedition'}
                  </button>
                  <button className="wild-glass" onClick={() => go('chapters')}>
                    <MapIcon size={17} />
                    Chapter select
                  </button>
                </div>
              </div>
              <div className="wild-geotag">
                <Crosshair size={17} />
                <span>
                  STAMPEDE TRAIL
                  <br />
                  <b>Alaska, United States</b>
                </span>
              </div>
            </div>
          </section>
          <section className="wild-wrap wild-overview">
            <div className="wild-chapterbar">
              <div>
                <span className="wild-label">
                  <i /> Your route
                </span>
                <h2>Expedition log</h2>
              </div>
              <button className="wild-link" onClick={() => go('chapters')}>
                All chapters <Layers3 size={16} />
              </button>
            </div>
            <div className="wild-overview-grid">
              {upcoming.map((ch) => (
                <ChapterCard
                  key={ch.number}
                  ch={ch}
                  entry={save.entries[ch.number]}
                  open={() => open(ch.number)}
                />
              ))}
            </div>
          </section>
        </>
      )}
      {screen === 'chapters' && (
        <section className="wild-wrap wild-library">
          <span className="wild-label">
            <MapIcon size={16} />
            Expedition atlas
          </span>
          <h1 ref={heading} tabIndex={-1}>
            Chapters
          </h1>
          <p>
            Choose any chapter in the book’s order. Each trail ends with a three-question review.
          </p>
          <div className="wild-librarybar">
            <div className="wild-filters">
              {['All chapters', 'Unfinished', 'Filed'].map((f) => (
                <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>
                  {f}
                </button>
              ))}
            </div>
            <span>{count} / 19 filed</span>
          </div>
          <div className="wild-atlas-grid">
            {route.map((ch) => (
              <ChapterCard
                key={ch.number}
                ch={ch}
                entry={save.entries[ch.number]}
                open={() => open(ch.number)}
              />
            ))}
          </div>
          {!route.length && (
            <p className="wild-empty">
              {filter === 'Filed'
                ? 'Complete a chapter review to file its report here.'
                : 'Every chapter report is filed.'}
            </p>
          )}
        </section>
      )}
      {screen === 'journal' && (
        <section className="wild-wrap wild-library">
          <span className="wild-label">
            <NotebookPen size={16} />
            Investigator’s notebook
          </span>
          <h1 ref={heading} tabIndex={-1}>
            Field journal
          </h1>
          <p>Reopen your evidence and review the answers in each chapter report.</p>
          <div className="wild-stats">
            <div>
              <Compass />
              <b>
                {found}
                <small> / 57</small>
              </b>
              <span>Field notes</span>
            </div>
            <div>
              <Flag />
              <b>
                {count}
                <small> / 19</small>
              </b>
              <span>Reports filed</span>
            </div>
          </div>
          {!found && !activities ? (
            <div className="wild-empty">
              <BookOpen size={31} />
              <h2>Your first page is waiting.</h2>
              <p>Visit a marked field site to collect a note.</p>
              <button className="wild-primary" onClick={() => open(lead)}>
                Enter the trail
              </button>
            </div>
          ) : (
            <div className="wild-journal">
              {chapters
                .filter(
                  (c) => save.entries[c.number]?.found.length || save.entries[c.number]?.activity,
                )
                .map((c) => {
                  const e = save.entries[c.number];
                  return (
                    <details key={c.number}>
                      <summary>
                        <span className="wild-label">{chapterLabel(c.number)}</span>
                        <b>{c.title}</b>
                        <small>{e.found.length} / 3 notes</small>
                        <ChevronRight size={16} />
                      </summary>
                      <div className="wild-journal-content">
                        {e.activity && (
                          <div>
                            <span className="wild-label">
                              <Check size={15} /> Field activity complete
                            </span>
                            <h3>{activityTitle(c.number)}</h3>
                          </div>
                        )}
                        {e.found.map((i) => (
                          <div key={i}>
                            <span className="wild-label">Field note 0{i + 1}</span>
                            <h3>{c.clues[i].name}</h3>
                            <p>{c.clues[i].text}</p>
                          </div>
                        ))}
                        {e.last.length === 3 && (
                          <div>
                            <span className="wild-label">Chapter review · Best {e.best}/3</span>
                            {c.questions.map((q, i) => (
                              <div className="wild-journal-q" key={q.prompt}>
                                <b>{q.prompt}</b>
                                <p>Your answer · {q.options[e.last[i]]}</p>
                                {q.answer !== e.last[i] && (
                                  <p>Correct answer · {q.options[q.answer]}</p>
                                )}
                                <p>{q.why}</p>
                              </div>
                            ))}
                          </div>
                        )}
                        <button className="wild-secondary" onClick={() => open(c.number)}>
                          Return to chapter
                        </button>
                      </div>
                    </details>
                  );
                })}
            </div>
          )}
        </section>
      )}
      {screen === 'play' && (
        <Expedition
          key={current.number}
          ch={current}
          entry={entry}
          update={update}
          sound={audio.current}
          allDone={count === 19}
          next={() => open(current.number < 19 ? current.number + 1 : lead)}
          atlas={() => go('chapters')}
          menu={() => go('base')}
        />
      )}
      <footer className="wild-footer wild-wrap">
        <span>
          <Mountain size={16} /> 18 chapters &amp; epilogue
        </span>
        <button onClick={() => setNotes(true)}>Sources &amp; credits</button>
      </footer>
      {notes && (
        <Dialog title="Sources & credits" className="wild-dialog" onClose={() => setNotes(false)}>
          <p>
            This expedition follows Jon Krakauer’s <i>Into the Wild</i> (1996) in book order. The
            player is a field investigator. The landscapes, evidence markers, and activities are
            illustrations. Witness testimony and Krakauer’s interpretations are identified in the
            field notes.
          </p>
          <ul>
            <li>
              <a
                href="https://penguinrandomhousehighereducation.com/book/?isbn=9780679428503"
                target="_blank"
                rel="noreferrer"
              >
                Publisher’s introduction and excerpt
              </a>
            </li>
            <li>
              <a
                href="https://www.sparknotes.com/lit/into-the-wild/sparklets/"
                target="_blank"
                rel="noreferrer"
              >
                Chapter-by-chapter reading companion
              </a>
            </li>
            <li>
              <a
                href="https://publications.americanalpineclub.org/articles/12197840300/Devils-Thumb-Solo"
                target="_blank"
                rel="noreferrer"
              >
                Krakauer’s account of Devils Thumb
              </a>
            </li>
            <li>
              <a
                href="https://www.newyorker.com/books/page-turner/chris-mccandless-died-update"
                target="_blank"
                rel="noreferrer"
              >
                Krakauer’s later discussion of the seed evidence
              </a>
            </li>
          </ul>
          <p>
            Title illustration created with OpenAI ImageGen. Trail art and music are generated in
            the game. Barlow Condensed is by Jeremy Tribby, distributed under the SIL Open Font
            License.
          </p>
        </Dialog>
      )}
    </main>
  );
}
