import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Backpack,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clapperboard,
  Compass,
  Footprints,
  Layers3,
  Mail,
  Map,
  MapPin,
  Mountain,
  NotebookPen,
  PawPrint,
  ScanLine,
  Utensils,
  Wheat,
  type LucideIcon,
} from 'lucide-react';
import type { Chapter } from './types';
import './field-activity.css';

type Common = { title: string; ending: string };
type Timeline = Common & { kind: 'timeline'; events: string[] };
type Sorting = Common & { kind: 'sorting'; bins: [string, string[]][] };
type Route = Common & { kind: 'route'; stops: [name: string, direction: string][] };
type Frame = [label: string, sketch: LucideIcon, brief: string];
type CameraActivity = Common & { kind: 'camera'; frames: Frame[] };
type Activity = Timeline | Sorting | Route | CameraActivity;

const activities: Record<number, Activity> = {
  1: {
    kind: 'camera',
    title: "Gallien's last look",
    frames: [
      [
        'The light pack',
        Backpack,
        "Frame the first thing that worries Gallien about the proposed length of Alex's trip.",
      ],
      ['The work boots', Footprints, 'Frame a piece of help that Alex actually takes with him.'],
      [
        'The camera',
        Camera,
        'Frame the object Alex hands to Gallien so he can make a record at the trailhead.',
      ],
    ],
    ending:
      'Gallien could testify to the pack, the boots and the photograph. What Alex did after the truck drove away was beyond his view.',
  },
  2: {
    kind: 'timeline',
    title: 'The bus before the headlines',
    events: [
      'A road crew uses the old bus as lodging.',
      'The project ends and travelers use the shelter.',
      'A weakened traveler puts up an appeal for help.',
      'Visitors discover the body and word reaches the authorities.',
    ],
    ending:
      'Bus 142 already had a history when Chris reached it. The earlier road project explains the unlikely shelter at the center of this chapter.',
  },
  3: {
    kind: 'sorting',
    title: 'What kept Chris in Carthage?',
    bins: [
      [
        'Making a living',
        ['Takes the dirty jobs at the grain elevator', 'Loses work when Westerberg goes to jail'],
      ],
      ['Making a home', ['Gives Westerberg an inscribed novel', 'Has his mail sent to Carthage']],
    ],
    ending: 'The job ended, yet the gift and the mailing address kept Chris connected to the town.',
  },
  4: {
    kind: 'route',
    title: 'Rebuild the southern journey',
    stops: [
      ['Detrital Wash', 'Start where Chris leaves his flooded Datsun near Lake Mead.'],
      ['California coast', 'Find the stretch where Jan and Bob give Chris a ride.'],
      ['Colorado River', 'Follow the waterway where Chris sets off in his canoe.'],
      ['Gulf of California', 'Finish at the salt water he reaches with help from duck hunters.'],
    ],
    ending:
      'The trip changes shape with the terrain. A car, lifts from strangers and a canoe leave very different trails for a reporter to follow.',
  },
  5: {
    kind: 'sorting',
    title: 'Two views of the same traveler',
    bins: [
      [
        'Bullhead City',
        [
          "A shift at the McDonald's grill",
          "A room in Charlie's empty trailer",
          'Paychecks under the name Chris McCandless',
        ],
      ],
      [
        'The Slabs',
        [
          "A place at Jan's flea-market table",
          'Jack London pitches to book buyers',
          "Organizing Jan's paperbacks",
        ],
      ],
    ],
    ending:
      'Coworkers and fellow vendors saw Chris doing different things. Their accounts make more sense when each is returned to its setting.',
  },
  6: {
    kind: 'timeline',
    title: 'The friendship in four moments',
    events: [
      'Franz teaches Chris to work leather.',
      'Franz asks about adopting Chris as a grandson.',
      'Chris writes encouraging Franz to travel.',
      "Franz moves to Chris's old campsite.",
    ],
    ending:
      'The belt and the campsite record both directions of the friendship. Each man changed what the other did.',
  },
  7: {
    kind: 'camera',
    title: 'The Carthage farewell',
    frames: [
      [
        'The grain elevator',
        Wheat,
        'Frame the place where Chris earns money and promises to return for harvest.',
      ],
      [
        "Gail's supper table",
        Utensils,
        'Find the setting where Gail hears Chris speak warmly about his sister.',
      ],
      [
        'A farewell postcard',
        Mail,
        'Frame the evidence sent after departure that acknowledges Chris might never come back.',
      ],
    ],
    ending:
      'The harvest promise and the farewell card sit uneasily together. Chris could imagine coming back and could also see that he might die.',
  },
  8: {
    kind: 'sorting',
    title: 'Reopen three Alaska case files',
    bins: [
      [
        'Gene Rosellini',
        ['Tries tools from earlier societies', 'Tests self-sufficiency over many years'],
      ],
      ['John Waterman', ['Completes a solo ascent of Mount Hunter', 'Later disappears on Denali']],
      [
        'Carl McCunn',
        ['Flies to a lake to photograph wildlife', 'Fails to arrange a return flight'],
      ],
    ],
    ending:
      'An experiment, a climb and a photography trip called for different skills and decisions. The setting alone explains very little.',
  },
  9: {
    kind: 'camera',
    title: 'The traces of Everett Ruess',
    frames: [
      [
        'A letter home',
        Mail,
        'Frame the evidence that lets readers hear how Ruess described travel himself.',
      ],
      [
        'The Nemo inscription',
        NotebookPen,
        'Find the trace his father connected with a character in Jules Verne.',
      ],
      [
        'Burros in a corral',
        PawPrint,
        'Frame the discovery that tells us where the pack animals were found.',
      ],
    ],
    ending:
      'The letters, inscription and burros support different claims. None settles what finally happened to Ruess in the chapter.',
  },
  10: {
    kind: 'route',
    title: 'Follow a name across state lines',
    stops: [
      [
        'Harvest convoy',
        "Start where a radio broadcast catches the attention of Westerberg's crew.",
      ],
      ['Grain elevator', 'Find the place Wayne searches for an employment form.'],
      [
        'Fairfax County',
        "Trace the verified name to the station where Sam recognizes Chris's photograph.",
      ],
      ['Maryland home', 'Finish where Sam and his wife take the news in person.'],
    ],
    ending:
      'A broadcast drew a witness, a record supplied a legal name, and a photograph brought the search to a family.',
  },
  11: {
    kind: 'camera',
    title: 'A portrait before the road',
    frames: [
      [
        'Family hike',
        Mountain,
        "Frame the setting of Walt's memory of a son impatient to keep climbing.",
      ],
      [
        'Cross-country shoes',
        Footprints,
        'Frame the activity in which Chris turned getting lost into a team exercise.',
      ],
      [
        'A shared meal',
        Utensils,
        "Find the object that recalls how Chris responded to poverty on Washington's streets.",
      ],
    ],
    ending:
      'These memories preserve curiosity, competitiveness and care. Each witness saw something a single label would miss.',
  },
  12: {
    kind: 'timeline',
    title: 'Before the silence',
    events: [
      'Chris gives Walt a telescope at his graduation party.',
      "In California, Chris learns about his father's first family.",
      'Chris writes for the student paper at Emory.',
      'After college graduation, Chris leaves and cuts contact.',
    ],
    ending:
      'The gift came before the painful discovery. Restoring the order shows how a relationship changed across the years.',
  },
  13: {
    kind: 'route',
    title: "Carine's journey home",
    stops: [
      [
        'Virginia Beach',
        'Begin at home, where Carine learns from her husband that Chris has died.',
      ],
      [
        'Fairbanks',
        "Trace the trip to the coroner's office where Carine and Sam collect his possessions.",
      ],
      ['Anchorage', 'Go to the city where the siblings receive their brother’s ashes.'],
      ['Maryland', 'End with the flight home. Carine carries the ashes in her knapsack.'],
    ],
    ending:
      'The recovered film could be developed. Bringing their brother home was an altogether different task, one that fell to Carine and Sam.',
  },
  14: {
    kind: 'timeline',
    title: "Assemble the climber's log",
    events: [
      'Krakauer travels north aboard a salmon boat.',
      'He makes camp on the Stikine Ice Cap.',
      'A plane delivers the supplies he has been waiting for.',
      'Thinning ice forces him down from the face.',
    ],
    ending:
      "This is Krakauer's own earlier expedition. His wait for the plane reveals the help behind his solo climb.",
  },
  15: {
    kind: 'sorting',
    title: 'The summit and what followed',
    bins: [
      [
        'On the expedition',
        [
          'Damages his borrowed tent while cooking',
          'Changes his intended route',
          'Reaches the summit of Devils Thumb',
        ],
      ],
      [
        'Looking back',
        [
          "Connects his ambition with his father's expectations",
          'Sees chance in his own survival',
          'Reflects on the limits of what the summit changed',
        ],
      ],
    ],
    ending:
      'The older narrator can put a meaning to events that the young climber was still living through. Readers get both versions of Krakauer.',
  },
  16: {
    kind: 'route',
    title: 'Trace the spring and summer trail',
    stops: [
      ['Fairbanks', 'Start at the city Gaylord Stuckey reaches with Chris.'],
      ['Trailhead', 'Mark the end of the ride with Jim Gallien.'],
      ['Bus 142', 'Find the shelter Chris reaches after the spring river crossing.'],
      [
        'Teklanika in July',
        'Trace the attempted return to the place where rising water turns him back.',
      ],
    ],
    ending:
      'A line on a map stays still while the river changes. The July journey cannot simply reverse the spring one.',
  },
  17: {
    kind: 'camera',
    title: "Through the reporter's viewfinder",
    frames: [
      [
        'The survey map',
        Map,
        "Identify what helps Krakauer's party locate a crossing Chris apparently never found.",
      ],
      [
        'The moose photograph',
        Camera,
        'Locate the image that helps correct an early claim about a caribou.',
      ],
      [
        'Rubber work boots',
        Footprints,
        "Find the personal gift that connects the bus to Gallien's truck.",
      ],
    ],
    ending:
      'The map explains a possibility, the photograph settles an identification, and a name on the boots ties an object to its giver.',
  },
  18: {
    kind: 'sorting',
    title: 'Who made this claim?',
    bins: [
      [
        "Chris's own record",
        [
          'Blames seeds in a journal entry',
          'Leaves a farewell message',
          'Writes beside a passage in Doctor Zhivago',
        ],
      ],
      [
        'Later interpretation',
        [
          'A coroner identifies probable starvation',
          'Krakauer considers a role for the seeds',
          "Krakauer reads a change in Chris's view of happiness",
        ],
      ],
    ],
    ending:
      'Chris recorded what he felt and thought. Later readers and investigators had to decide which larger conclusions the surviving evidence could bear.',
  },
  19: {
    kind: 'timeline',
    title: 'The parents’ visit',
    events: [
      'Walt and Billie reach the bus by helicopter.',
      'Billie recognizes a spoon from the family kitchen.',
      'A plaque and a suitcase of supplies are left inside.',
      'The family lifts off and the bus recedes from sight.',
    ],
    ending:
      'The helicopter leaves with the family. Their memorial and provisions stay behind for people they may never meet.',
  },
};

const activityIcons = {
  timeline: Clapperboard,
  sorting: Layers3,
  route: Compass,
  camera: ScanLine,
};
export const activityTitle = (number: number) => activities[number].title;
const activityNames = {
  timeline: 'Editing table',
  sorting: 'Archive desk',
  route: 'Route plotter',
  camera: 'Sketch finder',
};

function scrambled(length: number, seed: number) {
  const order = Array.from({ length }, (_, i) => i);
  let state = seed * 2309 + 17;
  for (let i = length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (order.every((item, i) => item === i)) order.push(order.shift()!);
  return order;
}

type GameProps<T> = { game: T; seed: number; finish: () => void };

function TimelineGame({ game, seed, finish }: GameProps<Timeline>) {
  const [order, setOrder] = useState(() => scrambled(game.events.length, seed));
  const [message, setMessage] = useState('Move the cards until the earliest event is at the top.');
  function move(from: number, to: number) {
    if (to < 0 || to >= order.length || to === from) return;
    const rearranged = [...order];
    rearranged.splice(to, 0, rearranged.splice(from, 1)[0]);
    setOrder(rearranged);
    setMessage('Moved to position ' + (to + 1) + '.');
  }
  function check() {
    const first = order.findIndex((value, index) => value !== index);
    if (first < 0) {
      finish();
      return;
    }
    setMessage(
      (first
        ? first + (first === 1 ? ' opening event is' : ' opening events are') + ' in place. '
        : '') +
        'Look for this event in position ' +
        (first + 1) +
        ': ' +
        game.events[first],
    );
  }
  return (
    <>
      <div className="wf-feedback" role="status">
        {message}
      </div>
      <ol className="wf-timeline">
        {order.map((id, pos) => (
          <li key={id}>
            <span className="wf-index">{pos + 1}</span>
            <span>{game.events[id]}</span>
            <div className="wf-movers">
              <button
                type="button"
                aria-label={'Move up: ' + game.events[id]}
                disabled={!pos}
                onClick={() => move(pos, pos - 1)}
              >
                <ArrowUp size={17} />
              </button>
              <button
                type="button"
                aria-label={'Move down: ' + game.events[id]}
                disabled={pos === order.length - 1}
                onClick={() => move(pos, pos + 1)}
              >
                <ArrowDown size={17} />
              </button>
            </div>
          </li>
        ))}
      </ol>
      <button type="button" className="wf-action" onClick={check}>
        <Check size={17} />
        Check sequence
      </button>
    </>
  );
}

function SortingGame({ game, seed, finish }: GameProps<Sorting>) {
  const cards = game.bins.flatMap(([, items], bin) => items.map((label) => ({ label, bin })));
  const [order] = useState(() => scrambled(cards.length, seed));
  const [pos, setPos] = useState(0);
  const [message, setMessage] = useState('Place each slip in the file it belongs to.');
  const card = cards[order[pos]];
  function file(bin: number) {
    if (card.bin !== bin) {
      setMessage('This slip belongs in a different file. Read the headings again.');
      return;
    }
    if (pos + 1 === cards.length) {
      finish();
      return;
    }
    setPos(pos + 1);
    setMessage('Filed under ' + game.bins[bin][0] + '. Choose a file for the next slip.');
  }
  return (
    <>
      <div className="wf-feedback" role="status">
        {message}
      </div>
      <div
        className="wf-slip"
        key={pos}
        draggable
        onDragStart={(e) => e.dataTransfer.setData('text/plain', card.label)}
      >
        <span>
          Loose slip {pos + 1} / {cards.length}
        </span>
        <strong>{card.label}</strong>
      </div>
      <div className="wf-bins">
        {game.bins.map(([name], i) => (
          <button
            type="button"
            key={name}
            onClick={() => file(i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.getData('text/plain') === card.label) file(i);
            }}
          >
            <span>
              <Layers3 size={17} />
              {name}
            </span>
            <small>{order.slice(0, pos).filter((id) => cards[id].bin === i).length} filed</small>
          </button>
        ))}
      </div>
    </>
  );
}

const pinPositions = [
  [19, 28],
  [74, 17],
  [29, 78],
  [77, 70],
];
function RouteGame({ game, seed, finish }: GameProps<Route>) {
  const [locations] = useState(() => scrambled(game.stops.length, seed));
  const [step, setStep] = useState(0);
  const [feedback, setFeedback] = useState('');
  function locate(id: number) {
    if (id !== step) {
      setFeedback('That station belongs to a different leg. Read the route cue again.');
      return;
    }
    if (step === game.stops.length - 1) {
      finish();
      return;
    }
    setStep(step + 1);
    setFeedback('Marked ' + game.stops[id][0] + '.');
  }
  const reached = Array.from({ length: step }, (_, id) =>
    pinPositions[locations.indexOf(id)].join(','),
  ).join(' ');
  return (
    <>
      <div className="wf-cue">
        <b>
          Leg {step + 1} / {game.stops.length}
        </b>
        <span>{game.stops[step][1]}</span>
      </div>
      <div className="wf-plot" aria-label="Schematic route. Choose a named station.">
        <svg preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true">
          <polyline points={reached} vectorEffect="non-scaling-stroke" />
        </svg>
        {locations.map((id, slot) => (
          <button
            type="button"
            key={id}
            disabled={id < step}
            className={id < step ? 'wf-marked' : ''}
            style={{ left: pinPositions[slot][0] + '%', top: pinPositions[slot][1] + '%' }}
            onClick={() => locate(id)}
          >
            {id < step ? <CircleCheck size={17} /> : <MapPin size={17} />} {game.stops[id][0]}
          </button>
        ))}
      </div>
      <div className="wf-feedback" role="status">
        {feedback || 'Select the station described above.'}
      </div>
    </>
  );
}

function CameraGame({ game, seed, finish }: GameProps<CameraActivity>) {
  const [strip] = useState(() => scrambled(game.frames.length, seed));
  const [frame, setFrame] = useState(() => strip.findIndex((id) => id === 1));
  const [step, setStep] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [name, Sketch] = game.frames[strip[frame]];
  function pan(amount: number) {
    setFrame((frame + amount + strip.length) % strip.length);
    setFeedback('');
  }
  function capture() {
    if (strip[frame] !== step) {
      setFeedback("This sketch doesn't show the requested detail. Pan to another one.");
      return;
    }
    if (step + 1 === game.frames.length) {
      finish();
      return;
    }
    setStep(step + 1);
    setFeedback(name + ' recorded. Find the next detail.');
  }
  return (
    <>
      <div className="wf-cue">
        <b>
          Frame {step + 1} / {game.frames.length}
        </b>
        <span>{game.frames[step][2]}</span>
      </div>
      <div
        className="wf-viewfinder"
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            e.stopPropagation();
            pan(e.key === 'ArrowLeft' ? -1 : 1);
          }
        }}
      >
        <button type="button" aria-label="Previous sketch" onClick={() => pan(-1)}>
          <ChevronLeft />
        </button>
        <div
          className="wf-sketch"
          role="group"
          aria-label="Current field sketch"
          aria-live="polite"
        >
          <Sketch key={name} size={68} strokeWidth={1.25} />
          <strong>{name}</strong>
        </div>
        <button type="button" aria-label="Next sketch" onClick={() => pan(1)}>
          <ChevronRight />
        </button>
      </div>
      <div className="wf-camera-controls">
        <button type="button" className="wf-action" onClick={capture}>
          <Camera size={17} />
          Record sketch
        </button>
        <div className="wf-feedback" role="status">
          {feedback || 'Pan through the sketches and record the requested detail.'}
        </div>
      </div>
    </>
  );
}

type ActivityProps = { chapter: Chapter; onComplete: () => void; onClose: () => void };
function ActivityDesk({ chapter, onComplete, onClose }: ActivityProps) {
  const [done, setDone] = useState(false);
  const game = activities[chapter.number];
  const Icon = activityIcons[game.kind];
  const controls = {
    seed: chapter.number,
    finish: () => {
      setDone(true);
      onComplete();
    },
  };
  return (
    <section className="wf-activity" aria-label={game.title}>
      <div className="wf-tool">
        <Icon size={16} />
        {activityNames[game.kind]}
      </div>
      <h3>{game.title}</h3>
      {done ? (
        <div className="wf-complete">
          <div role="status">
            <CircleCheck size={23} />
            <b>Fieldwork complete</b>
          </div>
          <p>{game.ending}</p>
          <button type="button" className="wf-action" onClick={onClose}>
            Return to trail
          </button>
        </div>
      ) : game.kind === 'timeline' ? (
        <TimelineGame game={game} {...controls} />
      ) : game.kind === 'sorting' ? (
        <SortingGame game={game} {...controls} />
      ) : game.kind === 'route' ? (
        <RouteGame game={game} {...controls} />
      ) : (
        <CameraGame game={game} {...controls} />
      )}
    </section>
  );
}

export default function FieldActivity(props: ActivityProps) {
  return <ActivityDesk key={props.chapter.number} {...props} />;
}
