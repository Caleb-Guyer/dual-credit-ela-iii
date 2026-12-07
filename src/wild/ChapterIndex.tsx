import { useState } from 'react';
import { Check, MapPin, Play } from 'lucide-react';
import { chapters } from './data';
import { chapterLabel } from './types';
import { chapterDirection } from './encounters';
import type { WildSave } from './save';
import EvidenceViewer from './EvidenceViewer';

export default function ChapterIndex({
  save,
  open,
}: {
  save: WildSave;
  open: (n: number) => void;
}) {
  const [selected, setSelected] = useState(save.current);
  const ch = chapters[selected - 1],
    entry = save.entries[selected],
    count = Object.values(save.entries).filter((e) => e.best != null).length;
  return (
    <section className="wt-index wild-wrap">
      <header>
        <div>
          <span className="wt-overline">Jon Krakauer · Into the Wild</span>
          <h1>Chapters</h1>
        </div>
        <span>{count} / 19 filed</span>
      </header>
      <div className="wt-index-spread">
        <div className="wt-index-list" aria-label="Chapters in book order">
          {chapters.map((c) => (
            <button
              key={c.number}
              aria-pressed={selected === c.number}
              onClick={() => setSelected(c.number)}
              aria-label={chapterLabel(c.number) + ' · ' + (c.number === 19 ? c.place : c.title)}
            >
              <span>{c.number === 19 ? 'EP' : String(c.number).padStart(2, '0')}</span>
              <strong>{c.title}</strong>
              {save.entries[c.number]?.best != null ? <Check size={16} /> : <i />}
            </button>
          ))}
        </div>
        <article className="wt-index-preview">
          <div className="wt-index-art">
            <span>
              Object study <i /> 01
            </span>
            <EvidenceViewer key={ch.number} chapter={ch} index={0} detail={0} />
            <small>{ch.clues[0].name}</small>
          </div>
          <div className="wt-index-info">
            <span className="wt-overline">
              {chapterLabel(ch.number)} · {ch.time}
            </span>
            <h2>{ch.title}</h2>
            <p>{chapterDirection(ch.number)}</p>
            <div className="wt-index-place">
              <MapPin size={15} />
              {ch.place}
            </div>
            <button className="wt-gold" onClick={() => open(ch.number)}>
              <Play size={16} fill="currentColor" />
              Enter chapter
            </button>
            {entry?.best != null && <small>Best review · {entry.best}/3</small>}
          </div>
        </article>
      </div>
    </section>
  );
}
