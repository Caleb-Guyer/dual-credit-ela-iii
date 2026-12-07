import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Compass,
  Flag,
  Footprints,
  Layers3,
  MapPin,
  Mountain,
  NotebookPen,
  ScanLine,
  Search,
  X,
} from 'lucide-react';
import { Dialog } from '../components/Common';
import { chapterLabel, type Chapter, type Question } from './types';
import type { Entry } from './save';
import { mountWorld, type Trail } from './world.js';
import type { FieldAudio } from './audio';
import FieldActivity, { activityTitle } from './FieldActivity';

type Props = {
  ch: Chapter;
  entry: Entry;
  update: (patch: Partial<Entry>) => void;
  sound: FieldAudio;
  next: () => void;
  allDone: boolean;
  atlas: () => void;
  menu: () => void;
};
const fileOrder = (number: number) => (number % 2 ? [1, 2, 0] : [2, 0, 1]);

function TrailScene({
  ch,
  entry,
  update,
  sound,
}: Pick<Props, 'ch' | 'entry' | 'update' | 'sound'>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<Trail | null>(null);
  const [near, setNear] = useState<number | null>(null);
  const [opened, setOpened] = useState<number | null>(null);
  const [activity, setActivity] = useState(false);
  const callback = useRef((i: number) => {});
  callback.current = (i) => {
    if (!entry.found.includes(i)) {
      update({ found: [...entry.found, i] });
      sound.cue('find');
    }
    world.current?.setPaused(true);
    setOpened(i);
  };
  const initial = useRef(entry.found);
  useLayoutEffect(() => {
    if (!canvas.current) return;
    const game = mountWorld({
      canvas: canvas.current,
      scene: ch.scene,
      clues: ch.clues,
      found: [...initial.current],
      reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
      onDiscover: (i) => callback.current(i),
      onProximity: setNear,
    });
    world.current = game;
    return () => {
      game.destroy();
      world.current = null;
    };
  }, [ch]);
  function closeNote() {
    setOpened(null);
    world.current?.setPaused(false);
  }
  const closeLabel = entry.found.length === 3 ? 'Open evidence board' : 'Return to trail';
  return (
    <>
      <div className="wild-scene">
        <canvas
          ref={canvas}
          aria-label={
            'Explore ' +
            ch.place +
            '. Use left and right to walk and E to inspect. Each site is also available below.'
          }
          tabIndex={0}
        />
        <div className="wild-location">
          <MapPin size={15} />
          {ch.place}
        </div>
        <div className="wild-world-controls">
          <div className="wild-dpad">
            {[-1, 1].map((d) => (
              <button
                key={d}
                aria-label={d < 0 ? 'Walk left' : 'Walk right'}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  world.current?.move(d);
                }}
                onPointerUp={() => world.current?.move(0)}
                onLostPointerCapture={() => world.current?.move(0)}
                onPointerCancel={() => world.current?.move(0)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    world.current?.move(d);
                  }
                }}
                onKeyUp={() => world.current?.move(0)}
                onBlur={() => world.current?.move(0)}
              >
                {d < 0 ? <ChevronLeft /> : <ChevronRight />}
              </button>
            ))}
          </div>
          <button
            className="wild-inspect"
            disabled={near === null}
            onClick={() => world.current?.interact()}
          >
            <ScanLine size={18} />
            {near === null ? 'Inspect' : ch.clues[near]?.name}
          </button>
        </div>
      </div>
      <div className="wild-field-mission">
        <div>
          <span className="wild-label">
            <Compass size={15} />
            Field activity
          </span>
          <h3>{activityTitle(ch.number)}</h3>
        </div>
        <button
          className="wild-secondary"
          onClick={() => {
            world.current?.setPaused(true);
            setActivity(true);
          }}
        >
          {entry.activity ? 'Replay activity' : 'Play activity'}
        </button>
      </div>
      <div className="wild-trail-dock">
        <div className="wild-dock-title">
          <span className="wild-label">
            <Footprints size={15} /> Field sites
          </span>
          <strong>{entry.found.length} / 3 visited</strong>
        </div>
        <p>
          Walk with A/D or the arrow keys. Press E by a marker to inspect it, or visit a site below.
        </p>
        <div className="wild-sites">
          {ch.clues.map((c, i) => (
            <button
              key={c.name}
              onClick={() => {
                world.current?.seek(i);
                world.current?.interact();
              }}
            >
              {entry.found.includes(i) ? <CircleCheck size={19} /> : <MapPin size={19} />}
              <span>{c.name}</span>
              <ChevronRight size={16} />
            </button>
          ))}
        </div>
        {entry.found.length === 3 && (
          <button className="wild-primary" onClick={() => update({ page: 'board' })}>
            <Layers3 size={17} />
            Open evidence board
          </button>
        )}
      </div>
      {activity && (
        <Dialog
          title="Field activity"
          wide
          className="wild-dialog"
          onClose={() => {
            world.current?.setPaused(false);
            setActivity(false);
          }}
        >
          <FieldActivity
            chapter={ch}
            onComplete={() => {
              update({ activity: true });
              sound.cue('file');
            }}
            onClose={() => {
              world.current?.setPaused(false);
              setActivity(false);
            }}
          />
        </Dialog>
      )}
      {opened !== null && (
        <Dialog title={ch.clues[opened].name} className="wild-dialog" onClose={closeNote}>
          <div className="wild-label">
            <NotebookPen size={16} />
            Field note {String(opened + 1).padStart(2, '0')} / 03
          </div>
          <p>{ch.clues[opened].text}</p>
          <div className="wild-note-line">
            <Check size={15} /> Recorded in your field journal
          </div>
          <button
            className="wild-primary"
            onClick={() => {
              closeNote();
              if (entry.found.length === 3) update({ page: 'board' });
            }}
          >
            {closeLabel}
          </button>
        </Dialog>
      )}
    </>
  );
}

function Board({ ch, entry, update, sound }: Pick<Props, 'ch' | 'entry' | 'update' | 'sound'>) {
  const order = fileOrder(ch.number);
  const current = [0, 1, 2].find((i) => !entry.filed.includes(i));
  const [miss, setMiss] = useState<number | null>(null);
  const complete = current === undefined;
  return (
    <div className="wild-board wild-paper">
      <div className="wild-label">
        <Layers3 size={16} />
        Evidence board <span>{entry.filed.length} / 3 filed</span>
      </div>
      <h2>{complete ? 'The evidence is in place.' : 'Connect the evidence'}</h2>
      <p>
        {complete
          ? 'Read across the three connections, then decide what they support.'
          : 'Read the field note and pin it under the caption it supports.'}
      </p>
      {!complete && (
        <div className="wild-slip" key={current}>
          <span className="wild-label">Loose field note · 0{current + 1}</span>
          <h3>{ch.clues[current].name}</h3>
          <p>{ch.clues[current].text}</p>
        </div>
      )}
      <div className="wild-pins">
        {order.map((i) => (
          <button
            key={i}
            disabled={entry.filed.includes(i)}
            className={entry.filed.includes(i) ? 'filed' : miss === i ? 'miss' : ''}
            onClick={() => {
              if (i !== current) {
                setMiss(i);
                return;
              }
              setMiss(null);
              sound.cue('file');
              update({ filed: [...entry.filed, i] });
            }}
          >
            {entry.filed.includes(i) ? <CircleCheck size={18} /> : <MapPin size={18} />}
            <b>{ch.clues[i].tag}</b>
            {entry.filed.includes(i) && <small>{ch.clues[i].name}</small>}
          </button>
        ))}
      </div>
      {miss !== null && (
        <p role="status" className="wild-hint">
          Look again at “{ch.clues[current!].name}.” Another caption fits this detail more closely.
        </p>
      )}
      {complete && (
        <button className="wild-primary" onClick={() => update({ page: 'theory' })}>
          <Search size={16} />
          Interpret the findings
        </button>
      )}
    </div>
  );
}

function ChoiceCard({
  q,
  pick,
  choose,
  next,
  label,
  button,
}: {
  q: Question;
  pick: number | null;
  choose: (i: number) => void;
  next: () => void;
  label: string;
  button: string;
}) {
  return (
    <div className="wild-question wild-paper">
      <div className="wild-label">
        <BookOpen size={16} />
        {label}
      </div>
      <h2>{q.prompt}</h2>
      <div className="wild-answers">
        {q.options.map((option, i) => (
          <button
            key={option}
            disabled={pick !== null}
            className={
              pick === null ? '' : i === q.answer ? 'correct' : i === pick ? 'incorrect' : ''
            }
            onClick={() => choose(i)}
          >
            <span>{String.fromCharCode(65 + i)}</span>
            {option}
            {pick !== null && i === q.answer && <Check size={19} />}
          </button>
        ))}
      </div>
      {pick !== null && (
        <div className="wild-feedback" role="status">
          <strong>{pick === q.answer ? 'That fits the evidence.' : 'Revisit this detail.'}</strong>
          <p>{q.why}</p>
          <button className="wild-primary" onClick={next}>
            {button}
          </button>
        </div>
      )}
    </div>
  );
}

export default function Expedition({
  ch,
  entry,
  update,
  sound,
  next,
  allDone,
  atlas,
  menu,
}: Props) {
  const h = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    h.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [ch.number, entry.page, entry.cursor]);
  const stage = ['trail', 'board', 'theory', 'review', 'result'].indexOf(entry.page);
  const result = entry.answers.filter((a, i) => a === ch.questions[i].answer).length;
  return (
    <div className="wild-expedition wild-wrap">
      <div className="wild-playtop">
        <button className="wild-back" onClick={menu}>
          <ArrowLeft size={16} /> Basecamp
        </button>
        <span className="wild-label">
          {chapterLabel(ch.number)} · {ch.time}
        </span>
      </div>
      <header className="wild-ch-head">
        <div>
          <h1 ref={h} tabIndex={-1}>
            {ch.title}
          </h1>
          <p>{ch.intro}</p>
        </div>
        <div
          className="wild-stages"
          aria-label={
            'Current stage: ' + ['Explore', 'Connect', 'Interpret', 'Review', 'Filed'][stage]
          }
        >
          {[
            ['Explore', Compass],
            ['Connect', Layers3],
            ['Interpret', Search],
            ['Review', BookOpen],
          ].map(([name, icon], i) => {
            const Icon = icon as typeof BookOpen;
            return (
              <span key={String(name)} className={stage === i ? 'active' : stage > i ? 'done' : ''}>
                {stage > i ? <Check size={16} /> : <Icon size={16} />}
                <small>{String(name)}</small>
              </span>
            );
          })}
        </div>
      </header>
      {entry.page === 'trail' && <TrailScene key={ch.number} {...{ ch, entry, update, sound }} />}
      {entry.page === 'board' && <Board {...{ ch, entry, update, sound }} />}
      {entry.page === 'theory' && (
        <ChoiceCard
          label="Field interpretation"
          q={ch.challenge}
          pick={entry.theory}
          choose={(theory) => update({ theory })}
          next={() => update({ page: 'review', cursor: 0 })}
          button="Start chapter review"
        />
      )}
      {entry.page === 'review' && (
        <ChoiceCard
          key={entry.cursor}
          label={'Chapter review · ' + (entry.cursor + 1) + ' of 3'}
          q={ch.questions[entry.cursor]}
          pick={entry.answers[entry.cursor] ?? null}
          choose={(i) => {
            if (entry.answers.length === entry.cursor) update({ answers: [...entry.answers, i] });
          }}
          next={() => {
            if (entry.cursor < 2) {
              update({ cursor: entry.cursor + 1 });
              return;
            }
            sound.cue('finish');
            update({
              page: 'result',
              best: Math.max(entry.best ?? 0, result),
              last: [...entry.answers],
            });
          }}
          button={entry.cursor < 2 ? 'Next question' : 'File chapter report'}
        />
      )}
      {entry.page === 'result' && (
        <div className="wild-result wild-paper">
          <div className="wild-label">
            <Flag size={16} />
            {allDone ? 'Expedition complete' : 'Chapter report filed'}
          </div>
          <div className="wild-scoreline">
            <div>
              <h2>{allDone ? 'Your field journal is complete.' : ch.title}</h2>
              <p>
                {allDone
                  ? 'You have followed the witnesses, examined the records, and reviewed every chapter and the epilogue.'
                  : 'Three field notes and your review are now in the journal.'}
              </p>
            </div>
            <div className="wild-score">
              <b>{result}/3</b>
              <span>Review score</span>
            </div>
          </div>
          <div className="wild-report">
            {ch.questions.map((q, i) => (
              <details key={q.prompt}>
                <summary>
                  {entry.answers[i] === q.answer ? <Check size={17} /> : <X size={17} />}
                  <span>{q.prompt}</span>
                </summary>
                <p>
                  <b>Your answer</b> {q.options[entry.answers[i]]}
                </p>
                {entry.answers[i] !== q.answer && (
                  <p>
                    <b>Correct answer</b> {q.options[q.answer]}
                  </p>
                )}
                <p>{q.why}</p>
              </details>
            ))}
          </div>
          <div className="wild-actions">
            <button className="wild-primary" onClick={allDone ? atlas : next}>
              <Mountain size={18} />
              {allDone
                ? 'View your chapters'
                : ch.number === 19
                  ? 'Continue the expedition'
                  : 'Continue to next chapter'}
            </button>
            <button
              className="wild-secondary"
              onClick={() => update({ page: 'review', cursor: 0, answers: [] })}
            >
              Retake review
            </button>
            <button
              className="wild-link"
              onClick={() =>
                update({ page: 'trail', filed: [], theory: null, cursor: 0, answers: [] })
              }
            >
              Revisit trail
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
