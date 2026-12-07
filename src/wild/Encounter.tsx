import { useId, useLayoutEffect, useRef, useState } from 'react';
import {
  Aperture,
  ArrowRight,
  Blend,
  BookOpen,
  Check,
  ChevronRight,
  Grip,
  Layers,
  MapPin,
  ScanLine,
  X,
} from 'lucide-react';
import type { Chapter } from './types';
import { chapterLabel } from './types';
import { encounterFor, type Examination } from './encounters';
import EvidenceViewer from './EvidenceViewer';
import './encounter.css';

type Props = {
  chapter: Chapter;
  index: number;
  known: boolean;
  onRecord: () => void;
  onClose: () => void;
};

const instruments = {
  handle: { Icon: Grip, label: 'Object study' },
  light: { Icon: Aperture, label: 'Light study' },
  pair: { Icon: Blend, label: 'Cross-reference' },
  route: { Icon: MapPin, label: 'Route tracing' },
  leaf: { Icon: Layers, label: 'Reading table' },
};

type ToolProps = {
  spec: Examination;
  complete: () => void;
  showDetail: (amount: number) => void;
};

function ObjectTool({ spec, complete, showDetail }: ToolProps) {
  const [travel, setTravel] = useState(0);
  function apply(amount: number) {
    setTravel(amount);
    showDetail(amount / 100);
    if (amount >= 90) complete();
  }
  const light = spec.kind === 'light';
  return (
    <div className={'we-instrument we-instrument-' + spec.kind}>
      <div className="we-instrument-face">
        <div className="we-endpoints">
          <span>{spec.marks[0][0]}</span>
          <span>{spec.marks[1][0]}</span>
        </div>
        <div className="we-track-shell">
          <input
            aria-label={spec.action}
            type="range"
            min="0"
            max="100"
            step="5"
            value={travel}
            onChange={(e) => apply(Number(e.currentTarget.value))}
          />
        </div>
        <span className="we-ruler-caption">
          {light ? 'Slide to reveal the detail' : 'Slide from left to right'}
        </span>
      </div>
      <button className="we-action" onClick={() => apply(100)}>
        {light ? <Aperture size={16} /> : <Grip size={16} />} {spec.action}
      </button>
    </div>
  );
}

function PairedRecords({ spec, complete, showDetail }: ToolProps) {
  const [opened, setOpened] = useState<number[]>([]);
  const [active, setActive] = useState<number | null>(null);
  function select(i: number) {
    setActive(i);
    showDetail(i === 0 ? 0.3 : 0.8);
    if (opened.includes(i)) return;
    const next = [...opened, i];
    setOpened(next);
    if (next.length === spec.marks.length) complete();
  }
  return (
    <div className="we-instrument we-instrument-pair">
      <p className="we-instruction">{spec.action}</p>
      <div className="we-records">
        {spec.marks.map(([label], i) => (
          <button key={label} aria-pressed={i === active} onClick={() => select(i)}>
            <span className="we-record-glyph">
              {opened.includes(i) ? <Check size={15} /> : <Layers size={16} />}
            </span>
            {label}
          </button>
        ))}
      </div>
      <p className="we-context" role="status">
        {active === null ? 'Open both records.' : spec.marks[active][1]}
      </p>
    </div>
  );
}

function RouteTool({ spec, complete, showDetail }: ToolProps) {
  const [visited, setVisited] = useState(0);
  const count = useRef(0);
  const dragged = useRef<number | null>(null);
  function visit(i: number) {
    if (count.current !== i) return;
    count.current += 1;
    setVisited(count.current);
    showDetail(count.current / spec.marks.length);
    if (count.current === spec.marks.length) complete();
  }
  function hit(x: number, y: number) {
    const button = document
      .elementFromPoint(x, y)
      ?.closest<HTMLButtonElement>('[data-we-waypoint]');
    if (button) visit(Number(button.dataset.weWaypoint));
  }
  return (
    <div className="we-instrument we-instrument-route">
      <p className="we-instruction">{spec.action}</p>
      <div
        className="we-route"
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          dragged.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          hit(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (dragged.current === e.pointerId) hit(e.clientX, e.clientY);
        }}
        onLostPointerCapture={() => {
          dragged.current = null;
        }}
      >
        {spec.marks.map(([label], i) => (
          <button
            key={label}
            data-we-waypoint={i}
            className={i < visited ? 'we-past' : i === visited ? 'we-next' : ''}
            onClick={() => visit(i)}
            aria-label={'Trace ' + label}
          >
            <i>{i < visited ? <Check size={12} /> : i + 1}</i>
            <span>{label}</span>
          </button>
        ))}
      </div>
      <p className="we-context" role="status">
        {visited
          ? spec.marks[visited - 1][1]
          : 'Touch the stops in order, or trace a line between them.'}
      </p>
    </div>
  );
}

function LeafTool({ spec, complete, showDetail }: ToolProps) {
  const [page, setPage] = useState(0);
  function turn() {
    if (page === spec.marks.length - 1) {
      complete();
      return;
    }
    const next = page + 1;
    setPage(next);
    showDetail(next / spec.marks.length);
  }
  return (
    <div className="we-instrument we-instrument-leaf">
      <div className="we-folio" key={page}>
        <div className="we-folio-count">
          <Layers size={12} /> {String(page + 1).padStart(2, '0')} /{' '}
          {String(spec.marks.length).padStart(2, '0')}
        </div>
        <strong>{spec.marks[page][0]}</strong>
        <p aria-live="polite">{spec.marks[page][1]}</p>
      </div>
      <button className="we-action" onClick={turn}>
        {page === spec.marks.length - 1 ? (
          <>
            <BookOpen size={16} />
            Record the sequence
          </>
        ) : (
          <>
            {spec.action}
            <ChevronRight size={16} />
          </>
        )}
      </button>
    </div>
  );
}

function Inspection({ chapter, index, known, onRecord, onClose }: Props) {
  const clue = chapter.clues[index],
    spec = encounterFor(chapter.number, index);
  const { Icon, label } = instruments[spec.kind];
  const [finished, setFinished] = useState(known);
  const [detail, setDetail] = useState(known ? 1 : 0);
  const recorded = useRef(known);
  const title = useId();
  const modal = useRef<HTMLDialogElement>(null);
  const finding = useRef<HTMLDivElement>(null);
  const followed = useRef(false);
  useLayoutEffect(() => {
    const el = modal.current;
    if (!el) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    el.showModal();
    return () => {
      el.close();
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);
  useLayoutEffect(() => {
    if (finished && followed.current) finding.current?.focus({ preventScroll: true });
  }, [finished]);
  function complete() {
    followed.current = true;
    setDetail(1);
    setFinished(true);
    if (!recorded.current) {
      recorded.current = true;
      onRecord();
    }
  }
  const toolProps = { spec, complete, showDetail: setDetail };
  const pose =
    spec.kind === 'handle'
      ? 'translateY(' + -detail * 10 + 'px) rotate(' + -detail * 3 + 'deg)'
      : undefined;
  return (
    <dialog
      className="we-dialog"
      ref={modal}
      aria-labelledby={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target !== e.currentTarget) return;
        const box = e.currentTarget.getBoundingClientRect();
        if (
          e.clientX < box.left ||
          e.clientX > box.right ||
          e.clientY < box.top ||
          e.clientY > box.bottom
        )
          onClose();
      }}
    >
      <header className="we-header">
        <span>
          <ScanLine size={15} /> Object examination
        </span>
        <button type="button" aria-label="Close examination" onClick={onClose}>
          <X size={19} />
        </button>
      </header>
      <div className="we-workbench">
        <div
          className={'we-display we-display-' + spec.kind}
          style={{ '--we-light': detail } as React.CSSProperties}
        >
          <div className="we-specimen-label">
            {chapterLabel(chapter.number)} <i /> {String(index + 1).padStart(2, '0')}
          </div>
          <div className="we-turntable" style={{ transform: pose }}>
            <EvidenceViewer
              chapter={chapter}
              index={index}
              detail={detail >= 0.5 ? 1 : 0}
              onTurn={
                spec.kind === 'handle' && /^turn the/i.test(spec.action) && !finished
                  ? complete
                  : undefined
              }
            />
          </div>
          <span className="we-specimen-caption">Reconstruction</span>
        </div>
        <div className="we-notes">
          <div className="we-source">
            <Icon size={14} />
            {label}
          </div>
          <h2 id={title}>{clue.name}</h2>
          <p className="we-attribution">{spec.source}</p>
          {finished ? (
            <div className="we-finding" tabIndex={-1} ref={finding}>
              <span>
                <Check size={15} /> In your field journal
              </span>
              <p>{clue.text}</p>
              <div className="we-close-row">
                <button className="we-action" onClick={onClose}>
                  Return to scene <ArrowRight size={15} />
                </button>
                <button
                  className="we-repeat"
                  onClick={() => {
                    setFinished(false);
                    setDetail(0);
                    followed.current = false;
                  }}
                >
                  Examine again
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="we-lead">{spec.lead}</p>
              {spec.kind === 'pair' ? (
                <PairedRecords {...toolProps} />
              ) : spec.kind === 'route' ? (
                <RouteTool {...toolProps} />
              ) : spec.kind === 'leaf' ? (
                <LeafTool {...toolProps} />
              ) : (
                <ObjectTool {...toolProps} />
              )}
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}

export default function Encounter(props: Props) {
  return <Inspection key={props.chapter.number + '-' + props.index} {...props} />;
}
