import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CircleCheck,
  Flag,
  Layers3,
  MapPin,
  Mountain,
  Search,
  X,
} from 'lucide-react';
import { chapterLabel, type Chapter, type Question } from './types';
import type { Entry } from './save';
import type { FieldAudio } from './audio';
import FieldSession from './FieldSession';
import { chapterCut } from './encounters';
type Props = {
  ch: Chapter;
  entry: Entry;
  update: (patch: Partial<Entry>) => void;
  sound: FieldAudio;
  next: () => void;
  allDone: boolean;
  atlas: () => void;
  menu: () => void;
  audible: boolean;
  toggleSound: () => void;
  journal: () => void;
};
const fileOrder = (number: number) => (number % 2 ? [1, 2, 0] : [2, 0, 1]);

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
  audible,
  toggleSound,
  journal,
}: Props) {
  const h = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    h.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [ch.number, entry.page, entry.cursor]);
  if (entry.page === 'trail')
    return (
      <FieldSession {...{ ch, entry, update, sound, audible, toggleSound, menu, atlas, journal }} />
    );
  const result = entry.answers.filter((a, i) => a === ch.questions[i].answer).length;
  return (
    <div className="wild-expedition wild-wrap">
      <div className="wild-playtop">
        <button className="wild-back" onClick={menu}>
          <ArrowLeft size={16} /> Title screen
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
          <p>
            {entry.page === 'result'
              ? chapterCut(ch.number)
              : entry.page === 'review'
                ? 'Review the chapter while the details are fresh.'
                : ch.intro}
          </p>
        </div>
      </header>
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
