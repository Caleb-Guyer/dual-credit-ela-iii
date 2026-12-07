import { useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Disc3,
  Map as MapIcon,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { chapterLabel } from './types';

export const archivePhotos = [
  {
    slug: 'range',
    name: 'Crossing the Outer Range',
    place: 'Denali National Park, Alaska',
    date: '28 August 2007',
    alt: 'Two hikers crossing a green ridge with the Alaska Range in the distance',
    source: 'https://www.flickr.com/photos/paxson_woelber/5433944661/',
  },
  {
    slug: 'bus',
    name: 'Brett and the Bus',
    place: 'Bus 142, Stampede Trail',
    date: '29 August 2007',
    alt: 'A visitor standing beside the green and white Fairbanks bus in 2007',
    source: 'https://www.flickr.com/photos/paxson_woelber/6941856773/',
  },
  {
    slug: 'interior',
    name: 'Brett reading in the bus',
    place: 'Inside Bus 142, Alaska',
    date: '28 August 2007',
    alt: 'A visitor reading Krakauer’s book inside the bus in 2007',
    source: 'https://www.flickr.com/photos/paxson_woelber/6795732630/',
  },
] as const;
export default function TitleScreen({
  resume,
  chapter,
  start,
  atlas,
  journal,
  credits,
  sound,
  toggle,
}: {
  resume: boolean;
  chapter: number;
  start: () => void;
  atlas: () => void;
  journal: () => void;
  credits: () => void;
  sound: boolean;
  toggle: () => void;
}) {
  const [frame, setFrame] = useState(0),
    photo = archivePhotos[frame];
  return (
    <section className={'wt-title wt-title-' + photo.slug}>
      <img
        key={photo.slug}
        className="wt-title-photo wild-keyart"
        src={import.meta.env.BASE_URL + 'wild/archive-' + photo.slug + '.webp'}
        alt={photo.alt}
      />
      <div className="wt-title-shade" />
      <header className="wt-mast">
        <a href="#course" aria-label="Return to ELA III collection">
          <span>III</span> DC ELA <ArrowUpRight size={14} />
        </a>
        <button onClick={toggle} aria-label={sound ? 'Mute sound' : 'Enable sound'}>
          {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
          <span>Sound {sound ? 'on' : 'off'}</span>
        </button>
      </header>
      <div className="wt-title-block">
        <p className="wt-author">From the book by Jon Krakauer</p>
        <h1 aria-label="Into the Wild">
          <em>Into the</em>
          <strong>WILD</strong>
        </h1>
        <nav className="wt-title-options" aria-label="Story menu">
          <button onClick={start} className="wt-start">
            <Play size={16} fill="currentColor" />
            <b>{resume ? 'Resume expedition' : 'Begin expedition'}</b>
            <small>{chapterLabel(chapter)}</small>
          </button>
          <button onClick={atlas}>
            <MapIcon size={18} />
            Chapters
          </button>
          <button onClick={journal}>
            <BookOpen size={18} />
            Field journal
          </button>
        </nav>
      </div>
      <aside className="wt-archive-control" aria-label="Documentary photographs">
        <div className="wt-film-row">
          <Disc3 size={16} />
          <span>Photo archive</span>
          <div />
          <button aria-label="Previous photograph" onClick={() => setFrame((frame + 2) % 3)}>
            <ChevronLeft size={17} />
          </button>
          <b>0{frame + 1} / 03</b>
          <button aria-label="Next photograph" onClick={() => setFrame((frame + 1) % 3)}>
            <ChevronRight size={17} />
          </button>
        </div>
        <p>{photo.place}</p>
        <small>{photo.date} · Paxson Woelber</small>
      </aside>
      <footer className="wt-title-footer">
        <span>
          18 chapters <i /> Epilogue
        </span>
        <button onClick={credits}>Sources &amp; credits</button>
      </footer>
    </section>
  );
}
