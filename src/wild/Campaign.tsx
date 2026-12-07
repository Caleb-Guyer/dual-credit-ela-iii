import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  AudioLines,
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  Flag,
  Map as MapIcon,
  Menu,
  Mountain,
  NotebookPen,
  Tent,
  VolumeX,
} from 'lucide-react';
import { Dialog } from '../components/Common';
import { chapters } from './data';
import { FieldAudio } from './audio';
import { blankEntry, completedCount, readWildSave, SAVE_KEY, type Entry } from './save';
import { chapterLabel } from './types';
import TitleScreen, { archivePhotos } from './TitleScreen';
import ChapterIndex from './ChapterIndex';
import { readPrint } from './darkroom';
import Expedition from './Expedition';
import { activityTitle } from './FieldActivity';
import './wild.css';
import './cinema.css';

type Screen = 'base' | 'chapters' | 'journal' | 'play';
export default function WildCampaign() {
  const [save, setSave] = useState(() => readWildSave());
  const [screen, setScreen] = useState<Screen>('base');
  const [mobile, setMobile] = useState(false);
  const [notes, setNotes] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [enlarged, setEnlarged] = useState<number | null>(null);
  const audio = useRef(new FieldAudio());
  const heading = useRef<HTMLHeadingElement>(null);
  const count = completedCount(save);
  const current = chapters[save.current - 1];
  const entry = save.entries[save.current] ?? blankEntry();
  const found = Object.values(save.entries).reduce((n, e) => n + e.found.length, 0);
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
  const journalPages =
    screen === 'journal'
      ? chapters.flatMap((ch) => {
          const print = readPrint(ch.number);
          const e = save.entries[ch.number];
          return print || e?.found.length || e?.activity
            ? [{ ch, e: e ?? blankEntry(), print }]
            : [];
        })
      : [];
  const prints = journalPages.flatMap(({ ch, print }) => (print ? [{ ch, print }] : []));
  const selectedPrint = prints.find((p) => p.ch.number === enlarged);
  return (
    <main className={'wild-app wild-screen-' + screen}>
      {(screen === 'journal' || screen === 'chapters') && (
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
      )}
      {storageError && (
        <p className="wild-storage" role="status">
          Browser storage is unavailable. This session will keep your field notes until you leave.
        </p>
      )}
      {screen === 'base' && (
        <TitleScreen
          resume={Object.keys(save.entries).length > 0}
          chapter={lead}
          start={() => open(lead)}
          atlas={() => go('chapters')}
          journal={() => go('journal')}
          credits={() => setNotes(true)}
          sound={save.sound}
          toggle={sound}
        />
      )}
      {screen === 'chapters' && <ChapterIndex save={save} open={open} />}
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
          {prints.length > 0 && (
            <div className="wt-contact">
              <h2>Contact sheet</h2>
              <div>
                {prints.map(({ ch, print }) => (
                  <button
                    key={ch.number}
                    onClick={() => setEnlarged(ch.number)}
                    aria-label={'View photograph · ' + chapterLabel(ch.number)}
                  >
                    <img src={print.image} alt={print.caption} />
                    <span>
                      {chapterLabel(ch.number)} · {print.caption}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {selectedPrint && (
            <Dialog
              title={selectedPrint.print.caption}
              className="wt-dialog wt-enlargement"
              onClose={() => setEnlarged(null)}
            >
              <img src={selectedPrint.print.image} alt={selectedPrint.print.caption} />
              <p>
                {chapterLabel(selectedPrint.ch.number)} · {selectedPrint.ch.place}
              </p>
            </Dialog>
          )}
          {!journalPages.length ? (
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
              {journalPages.map(({ ch: c, e, print }) => {
                return (
                  <details key={c.number}>
                    <summary>
                      <span className="wild-label">{chapterLabel(c.number)}</span>
                      <b>{c.title}</b>
                      <small>
                        {e.found.length} / 3 notes{print && ' · 1 photo'}
                      </small>
                      <ChevronRight size={16} />
                    </summary>
                    <div className="wild-journal-content">
                      {print && (
                        <div>
                          <span className="wild-label">Photograph</span>
                          <button
                            className="wild-link"
                            onClick={() => setEnlarged(c.number)}
                            aria-label={'Open chapter photograph · ' + print.caption}
                          >
                            {print.caption}
                          </button>
                        </div>
                      )}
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
          audible={save.sound}
          toggleSound={sound}
          journal={() => go('journal')}
        />
      )}
      {(screen === 'journal' || screen === 'chapters') && (
        <footer className="wild-footer wild-wrap">
          <span>
            <Mountain size={16} /> 18 chapters &amp; epilogue
          </span>
          <button onClick={() => setNotes(true)}>Sources &amp; credits</button>
        </footer>
      )}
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
            Opening photographs by Paxson Woelber, August 2007. These photographs document a later
            visit to Alaska. The game uses resized copies, cropped and color-graded on screen.
          </p>
          <ul>
            {archivePhotos.map((p) => (
              <li key={p.slug}>
                <a href={p.source} target="_blank" rel="noreferrer">
                  {p.name}
                </a>
              </li>
            ))}
            <li>
              <a
                href="https://creativecommons.org/licenses/by/2.0/"
                target="_blank"
                rel="noreferrer"
              >
                Creative Commons Attribution 2.0
              </a>
            </li>
          </ul>
          <p>
            Scene models, object studies, sound design, and music were made for this game. Barlow
            Condensed is by Jeremy Tribby, distributed under the SIL Open Font License.
          </p>
        </Dialog>
      )}
    </main>
  );
}
