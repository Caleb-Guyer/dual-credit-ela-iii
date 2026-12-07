import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Camera,
  Check,
  ChevronRight,
  Compass,
  Focus,
  Map as MapIcon,
  Pause,
  Play,
  ScanLine,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Dialog } from '../components/Common';
import { chapterLabel, type Chapter } from './types';
import type { Entry } from './save';
import type { FieldAudio } from './audio';
import { activityTitle } from './FieldActivity';
import FieldActivity from './FieldActivity';
import Encounter from './Encounter';
import { chapterCut, chapterDirection } from './encounters';
import { mountWorld } from './world.js';
import { readPosition, writePosition, readPrint, savePrint, type CameraPosition } from './darkroom';
import { createTrail3D, trailSites } from './trail3d';

type Props = {
  ch: Chapter;
  entry: Entry;
  update: (patch: Partial<Entry>) => void;
  sound: FieldAudio;
  audible: boolean;
  toggleSound: () => void;
  menu: () => void;
  atlas: () => void;
  journal: () => void;
};
type Mode = 'intro' | 'roam' | 'pause' | 'map' | 'camera' | 'proof' | 'activity' | 'cut';
type Controls = {
  walk: (x: number, z: number) => void;
  look: (x: number, y: number) => void;
  interact: () => void;
  seek: (i: number) => void;
  setPaused: (p: boolean) => void;
  destroy: () => void;
  capture: () => string | null;
  setLens?: (n: number) => void;
  markFound?: (i: number) => void;
};
function SceneMap({
  ch,
  found,
  position,
  showPlan,
  visit,
}: {
  ch: Chapter;
  found: number[];
  position: CameraPosition;
  showPlan: boolean;
  visit: (i: number) => void;
}) {
  const sites = trailSites(ch);
  const points = [{ x: 0, z: 9 }, ...sites, position];
  const xs = points.map((p) => p.x),
    zs = points.map((p) => p.z);
  const left = Math.min(...xs) - 4,
    top = Math.min(...zs) - 4;
  const scale = Math.min(280 / (Math.max(...xs) - left + 4), 160 / (Math.max(...zs) - top + 4));
  const map = (p: { x: number; z: number }) => ({
    x: 28 + (p.x - left) * scale,
    y: 15 + (p.z - top) * scale,
  });
  const you = map(position);
  return (
    <div className="wt-map-body">
      {showPlan && (
        <svg
          className="wt-map-art"
          viewBox="0 0 340 200"
          role="img"
          aria-label="Scene plan showing your position and three field sites"
        >
          <defs>
            <pattern id="wild-map-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M20 0H0V20" fill="none" stroke="#9d9d79" strokeWidth=".5" />
            </pattern>
          </defs>
          <rect width="340" height="200" fill="#dfd9bd" />
          <rect width="340" height="200" fill="url(#wild-map-grid)" />
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              d={
                'M' +
                (-70 + i * 13) +
                ' -15 C ' +
                (80 + i * 9) +
                ' 48 ' +
                (-110 + i * 12) +
                ' 92 ' +
                (70 + i * 10) +
                ' 220'
              }
              fill="none"
              stroke="#9fa083"
              strokeWidth=".8"
            />
          ))}
          <polyline
            points={points
              .slice(0, 4)
              .map((p) => {
                const q = map(p);
                return q.x + ',' + q.y;
              })
              .join(' ')}
            stroke="#7f6e4d"
            strokeDasharray="3 5"
            strokeWidth="2"
            fill="none"
          />
          {sites.map((p, i) => {
            const q = map(p);
            return (
              <g key={i}>
                <circle cx={q.x} cy={q.y} r="11" fill={found.includes(i) ? '#586853' : '#323e35'} />
                <text x={q.x} y={q.y + 4} textAnchor="middle" fill="#fff8df" fontSize="12">
                  {i + 1}
                </text>
              </g>
            );
          })}
          <circle cx={you.x} cy={you.y} r="5" fill="#dc8848" stroke="#322d20" strokeWidth="2" />
          <text x="318" y="21" fill="#343c31" textAnchor="middle" fontSize="10">
            N
          </text>
          <path d="M318 24l-3 9 3-2 3 2z" fill="#374532" />
        </svg>
      )}
      <p>
        Choose a field site to travel there.{showPlan ? ' The amber dot marks your position.' : ''}
      </p>
      <div className="wt-site-list">
        {ch.clues.map((c, i) => (
          <button key={c.name} onClick={() => visit(i)}>
            <span>0{i + 1}</span>
            <b>{c.name}</b>
            {found.includes(i) ? <Check size={17} /> : <ChevronRight size={17} />}
          </button>
        ))}
      </div>
    </div>
  );
}
export default function FieldSession({
  ch,
  entry,
  update,
  sound,
  audible,
  toggleSound,
  menu,
  atlas,
  journal,
}: Props) {
  const [mode, setMode] = useState<Mode>(() =>
    entry.found.length || readPosition(ch.number) ? 'roam' : 'intro',
  );
  const [exam, setExam] = useState<number | null>(null),
    [near, setNear] = useState<number | null>(null),
    [engine, setEngine] = useState<'loading' | '3d' | '2d'>('loading');
  const [zoom, setZoom] = useState(1),
    [exposure, setExposure] = useState<string | null>(null),
    [notice, setNotice] = useState('');
  const canvas = useRef<HTMLCanvasElement>(null),
    flat = useRef<HTMLCanvasElement>(null),
    game = useRef<Controls | null>(null);
  const heading = useRef<HTMLSpanElement>(null),
    distance = useRef<HTMLSpanElement>(null),
    needle = useRef<HTMLElement>(null);
  const pos = useRef<CameraPosition>(readPosition(ch.number) ?? { x: 0, z: 9, yaw: 0 });
  const finishedOnThisObject = useRef(false);
  const started = useRef(!!readPosition(ch.number)),
    entryRef = useRef(entry),
    modeRef = useRef(mode),
    examRef = useRef(exam);
  modeRef.current = mode;
  examRef.current = exam;
  entryRef.current = entry;
  const openExam = (i: number) => {
    if (modeRef.current !== 'roam') return;
    finishedOnThisObject.current = false;
    game.current?.setPaused(true);
    setExam(i);
  };
  useLayoutEffect(() => {
    if (!canvas.current || !flat.current) return;
    let saveTime = 0;
    sound.environment(ch.scene, ch.number);
    const c = canvas.current,
      f = flat.current;
    let disposed = false;
    function installFlat() {
      if (disposed) return;
      game.current?.destroy();
      c.hidden = true;
      f.hidden = false;
      const side = mountWorld({
        deferCollection: true,
        canvas: f,
        scene: ch.scene,
        clues: ch.clues,
        found: entryRef.current.found,
        reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
        onDiscover: openExam,
        onProximity: setNear,
      });
      game.current = {
        ...side,
        walk: (x, z) => side.move(x || z),
        look: () => {},
        capture: () => f.toDataURL('image/jpeg', 0.75),
      };
      setEngine('2d');
      game.current.setPaused(
        examRef.current !== null || !['roam', 'camera'].includes(modeRef.current),
      );
    }
    try {
      game.current = createTrail3D({
        canvas: c,
        chapter: ch,
        found: entryRef.current.found,
        position: readPosition(ch.number),
        onLost: () => queueMicrotask(installFlat),
        onNearby: setNear,
        onInspect: openExam,
        onStep: () => sound.step(),
        onPosition: (x, z, yaw) => {
          pos.current = { x, z, yaw };
          if (modeRef.current !== 'intro') started.current = true;
          if (started.current && performance.now() - saveTime > 2200) {
            writePosition(ch.number, pos.current);
            saveTime = performance.now();
          }
        },
        onHeading: (yaw, meters, bearing) => {
          const degrees = ((Math.round((yaw * 180) / Math.PI) % 360) + 360) % 360;
          if (heading.current)
            heading.current.textContent =
              ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(degrees / 45) % 8] +
              '  ' +
              String(degrees).padStart(3, '0') +
              '°';
          if (distance.current)
            distance.current.textContent = Number.isFinite(meters) ? Math.round(meters) + ' m' : '';
          if (needle.current) needle.current.style.transform = 'rotate(' + bearing + 'rad)';
        },
      });
      setEngine('3d');
    } catch {
      installFlat();
    }
    game.current?.setPaused(modeRef.current !== 'roam' && modeRef.current !== 'camera');
    const checkpoint = () => {
      if (started.current) writePosition(ch.number, pos.current);
    };
    window.addEventListener('pagehide', checkpoint);
    return () => {
      disposed = true;
      window.removeEventListener('pagehide', checkpoint);
      checkpoint();
      game.current?.destroy();
      game.current = null;
    };
  }, [ch, sound]);
  useLayoutEffect(() => {
    game.current?.setPaused(exam !== null || !['roam', 'camera'].includes(mode));
    if (mode === 'roam') {
      game.current?.setLens?.(1);
      setZoom(1);
    }
  }, [mode, exam]);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(''), 3200);
    return () => clearTimeout(t);
  }, [notice]);
  function enter() {
    started.current = true;
    writePosition(ch.number, pos.current);
    setMode('roam');
  }
  function photograph() {
    const picture = game.current?.capture();
    if (!picture) {
      setNotice('The camera could not expose this frame. Try again.');
      return;
    }
    sound.cue('shutter');
    setExposure(picture);
    setMode('proof');
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.repeat ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        exam !== null ||
        document.querySelector('dialog[open]')
      )
        return;
      const k = e.key.toLowerCase();
      if (k === 'escape' && (mode === 'camera' || mode === 'proof' || mode === 'roam')) {
        e.preventDefault();
        setMode(mode === 'roam' ? 'pause' : 'roam');
      }
      if (mode === 'intro' && k === 'enter' && engine !== 'loading') {
        e.preventDefault();
        enter();
      }
      if (mode === 'roam' && k === 'm') {
        e.preventDefault();
        setMode('map');
      }
      if (mode === 'roam' && k === 'c') {
        e.preventDefault();
        setMode('camera');
      }
      if (mode === 'camera' && k === 'f') {
        e.preventDefault();
        photograph();
      }
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [mode, exam, engine]);
  const free = mode === 'roam' || mode === 'camera',
    complete = entry.found.length === 3;
  const firstMissing = ch.clues.find((_, i) => !entry.found.includes(i));
  function closeExam() {
    setExam(null);
    setMode(finishedOnThisObject.current ? 'cut' : 'roam');
    finishedOnThisObject.current = false;
  }
  function jump(i: number) {
    setMode('roam');
    modeRef.current = 'roam';
    game.current?.setPaused(false);
    game.current?.seek(i);
    game.current?.interact();
  }
  function keepPhoto() {
    if (!exposure) return;
    const saved = savePrint(ch.number, {
      image: exposure,
      caption: near === null ? ch.place : ch.clues[near].name,
    });
    setExposure(null);
    setMode('roam');
    setNotice(
      saved
        ? 'Photograph added to your field journal.'
        : 'Photograph kept for this session. Browser storage is full.',
    );
  }
  const hideHud = exam !== null || !free;
  return (
    <section
      className={'wt-scene mode-' + mode}
      data-renderer={engine}
      aria-label={chapterLabel(ch.number) + ' · ' + ch.title}
    >
      <canvas
        ref={canvas}
        className="wt-world"
        tabIndex={free ? 0 : -1}
        hidden={engine === '2d'}
        aria-label="First-person scene. Use W A S D to walk, left and right arrows to look, and E to examine."
      />
      <canvas
        ref={flat}
        className="wt-world wt-flat"
        tabIndex={free ? 0 : -1}
        hidden={engine !== '2d'}
        aria-label="Illustrated trail. Use left and right to walk and E to examine."
      />
      {!hideHud && (
        <div className="wt-hud">
          <header className="wt-hud-top">
            <div className="wt-slug">
              <span>{ch.number === 19 ? ch.place : chapterLabel(ch.number)}</span>
              <h1>{ch.title}</h1>
            </div>
            <div className="wt-tools">
              <button aria-label="Scene map" onClick={() => setMode('map')}>
                <MapIcon />
              </button>
              <button aria-label="Pause game" onClick={() => setMode('pause')}>
                <Pause />
              </button>
            </div>
          </header>
          {mode === 'roam' ? (
            <>
              <div className="wt-crosshair" aria-hidden="true" />
              <div className="wt-goal">
                <span className="wt-overline">
                  {complete ? 'Scene documented' : 'On the trail'} <i /> {entry.found.length} / 3
                </span>
                <p>{complete ? chapterCut(ch.number) : chapterDirection(ch.number)}</p>
                {complete && (
                  <button className="wt-light-action" onClick={() => setMode('cut')}>
                    Finish scene
                  </button>
                )}
              </div>
              <div className="wt-compass">
                <Compass size={17} />
                <span ref={heading}>{engine === '2d' ? 'Trail' : 'N  000°'}</span>
                {firstMissing && engine === '3d' && (
                  <>
                    <i ref={needle}>▴</i>
                    <span ref={distance} />
                  </>
                )}
              </div>
              {near !== null && (
                <button className="wt-interact" onClick={() => game.current?.interact()}>
                  <kbd>E</kbd>
                  <span>
                    {entry.found.includes(near) ? 'Revisit' : 'Examine'}{' '}
                    <b>{ch.clues[near].name}</b>
                  </span>
                </button>
              )}
              <div className="wt-help">
                {engine === '2d' ? '← →  Walk' : 'WASD  Walk   •   Drag to look   •   Shift  Run'}
                <button onClick={() => setMode('camera')}>
                  <Camera size={15} /> Camera <kbd>C</kbd>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="wt-brackets" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </div>
              <div className="wt-film-info">
                <span>35 mm</span> / {zoom === 1 ? '35' : zoom === 1.5 ? '52' : '70'} mm lens
              </div>
              <div className="wt-camera-tools">
                <button onClick={() => setMode('roam')} aria-label="Put camera away">
                  <X />
                </button>
                {engine === '3d' && (
                  <button
                    onClick={() => {
                      const n = zoom === 1 ? 1.5 : zoom === 1.5 ? 2 : 1;
                      setZoom(n);
                      game.current?.setLens?.(n);
                    }}
                  >
                    {zoom}×
                  </button>
                )}
                <button className="wt-shutter" aria-label="Take photograph" onClick={photograph}>
                  <Camera />
                </button>
              </div>
            </>
          )}
          <div className="wt-thumbpad" aria-label="Movement controls">
            {(
              [
                [0, 1, ArrowUp, 'Walk forward'],
                [-1, 0, ArrowLeft, 'Step left'],
                [0, -1, ArrowDown, 'Walk backward'],
                [1, 0, ArrowRight, 'Step right'],
              ] as const
            ).map(([x, z, I, label]) => (
              <button
                key={label}
                aria-label={label}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  game.current?.walk(x, z);
                }}
                onPointerUp={() => game.current?.walk(0, 0)}
                onLostPointerCapture={() => game.current?.walk(0, 0)}
                onPointerCancel={() => game.current?.walk(0, 0)}
              >
                <I size={18} />
              </button>
            ))}
          </div>
        </div>
      )}
      {mode === 'intro' && (
        <div className="wt-cinematic wt-opening">
          <div className="wt-cinema-copy">
            <span className="wt-overline">
              {chapterLabel(ch.number)} <i /> {ch.time}
            </span>
            <h1>{ch.title}</h1>
            <p>{ch.intro}</p>
            <button disabled={engine === 'loading'} onClick={enter}>
              <Play size={15} fill="currentColor" />
              {engine === 'loading' ? 'Opening scene…' : 'Enter scene'}
            </button>
            <small>
              <span className="wt-keyboard-copy">
                {engine === '2d'
                  ? 'Illustrated trail · use the arrow keys'
                  : 'WASD to walk · drag to look · E to examine'}
              </span>
              <span className="wt-touch-copy">
                {engine === '2d'
                  ? 'Hold an arrow to walk, or tap a marker to visit it.'
                  : 'Hold the arrows to walk. Drag the scene to look around. Tap Examine beside an object.'}
              </span>
            </small>
          </div>
        </div>
      )}
      {mode === 'cut' && (
        <div className="wt-cinematic wt-cut">
          <div className="wt-cinema-copy">
            <span className="wt-overline">
              End of {chapterLabel(ch.number)} <i />
            </span>
            <h2>{ch.title}</h2>
            <p>{chapterCut(ch.number)}</p>
            <button
              onClick={() => update({ storyCut: true, page: 'review', cursor: 0, answers: [] })}
            >
              Chapter review <BookOpen size={17} />
            </button>
            <button className="wt-quiet" onClick={() => setMode('roam')}>
              Stay in the scene
            </button>
          </div>
        </div>
      )}
      {mode === 'proof' && exposure && (
        <div className="wt-proof">
          <figure>
            <img src={exposure} alt={'Your photograph of ' + ch.place} />
            <figcaption>
              {ch.place}
              <span>{chapterLabel(ch.number)}</span>
            </figcaption>
          </figure>
          <div>
            <button onClick={() => setMode('camera')}>Retake</button>
            <button onClick={keepPhoto}>
              {readPrint(ch.number) ? 'Replace journal photo' : 'Keep photograph'}
            </button>
          </div>
        </div>
      )}
      {mode === 'map' && (
        <Dialog title="Scene map" className="wt-dialog" onClose={() => setMode('roam')}>
          <SceneMap
            ch={ch}
            position={pos.current}
            found={entry.found}
            visit={jump}
            showPlan={engine === '3d'}
          />
        </Dialog>
      )}
      {mode === 'pause' && (
        <Dialog title="Paused" className="wt-dialog wt-pause" onClose={() => setMode('roam')}>
          <p>
            {ch.place} · {ch.time}
          </p>
          <div className="wt-pause-menu">
            <button onClick={() => setMode('roam')}>
              <Play />
              Return to scene
            </button>
            <button onClick={() => setMode('map')}>
              <MapIcon />
              Scene map
            </button>
            <button onClick={() => setMode('activity')}>
              <Focus />
              {entry.activity ? 'Replay activity' : 'Play activity'}
              <small>{activityTitle(ch.number)}</small>
            </button>
            {complete && (
              <button onClick={() => update({ page: 'board' })}>
                <ScanLine />
                Study the evidence
              </button>
            )}
            <button onClick={journal}>
              <BookOpen />
              Field journal
            </button>
            <button onClick={atlas}>
              <Compass />
              Chapters
            </button>
            <button onClick={toggleSound}>
              {audible ? <Volume2 /> : <VolumeX />}Sound {audible ? 'on' : 'off'}
            </button>
            <button onClick={menu}>
              <ArrowLeft />
              Title screen
            </button>
          </div>
          <p className="wt-instructions">
            <span className="wt-keyboard-copy">
              {engine === '3d'
                ? 'Move with WASD or the up and down arrows. Drag or use left and right arrows to look. Hold Shift to run. Press E to examine, M for the map, C for the camera, and Esc to pause.'
                : 'Walk with the arrow keys and press E to examine. The scene map takes you directly to each site.'}
            </span>
            <span className="wt-touch-copy">
              {engine === '3d'
                ? 'Hold the on-screen arrows to walk and drag the scene to turn. Tap Examine when you reach an object.'
                : 'Hold an on-screen arrow to walk, or tap a marker to visit it.'}{' '}
              The scene map can take you straight to a field site.
            </span>
          </p>
        </Dialog>
      )}
      {mode === 'activity' && (
        <Dialog title="Field activity" className="wild-dialog" onClose={() => setMode('roam')}>
          <FieldActivity
            chapter={ch}
            onComplete={() => {
              update({ activity: true });
              sound.cue('file');
            }}
            onClose={() => setMode('roam')}
          />
        </Dialog>
      )}
      {exam !== null && (
        <Encounter
          key={ch.number + '-' + exam}
          chapter={ch}
          index={exam}
          known={entry.found.includes(exam)}
          onRecord={() => {
            if (exam === null || entryRef.current.found.includes(exam)) return;
            game.current?.markFound?.(exam);
            const found = [...entryRef.current.found, exam];
            finishedOnThisObject.current = found.length === ch.clues.length;
            entryRef.current = { ...entryRef.current, found };
            update({ found });
            sound.cue('find');
          }}
          onClose={closeExam}
        />
      )}
      {notice && (
        <p role="status" className="wt-toast">
          {notice}
        </p>
      )}
    </section>
  );
}
