// The objects are reconstructions. Captions describe the book's evidence in our own words.
export type EncounterKind = 'handle' | 'light' | 'route' | 'pair' | 'leaf';
type Mark = readonly [label: string, caption: string];
export type Examination = {
  kind: EncounterKind;
  source: string;
  lead: string;
  action: string;
  marks: readonly Mark[];
};
type SceneEdit = {
  direction: string;
  cut: string;
  objects: readonly [Examination, Examination, Examination];
};

function object(
  kind: EncounterKind,
  source: string,
  lead: string,
  action: string,
  ...marks: Mark[]
): Examination {
  return { kind, source, lead, action, marks };
}

const edits: SceneEdit[] = [
  {
    direction:
      'Follow the last ride with Jim Gallien. Find what made him uneasy enough to offer a stranger his boots.',
    cut: 'Gallien drives back to the highway. The next people who can tell us anything about Alex come upon a bus in September.',
    objects: [
      object(
        'handle',
        'Jim Gallien’s recollection',
        'A man who plans to be gone for months puts this pack in Gallien’s truck. Take the weight of it.',
        'Lift the pack',
        ['On the ground', 'Take up the slack in the strap.'],
        ['By the strap', 'Gallien remembers how little there was to lift.'],
      ),
      object(
        'pair',
        'The ride to the trail',
        'Gallien makes two offers. One would change where the truck goes. The other fits on a pair of feet.',
        'Compare the offers',
        ['Anchorage', 'Gallien offers a detour for better equipment. Alex wants to keep going.'],
        ['Work boots', 'These he takes. The boots at the end of the ride belong to Gallien.'],
      ),
      object(
        'light',
        'The trailhead photograph',
        'At the trailhead the camera changes hands. Bring the moment of the handoff into focus.',
        'Focus the camera',
        ['The passenger', 'Alex asks for a picture.'],
        ['The driver', 'Gallien stands behind the camera. His part of the journey ends here.'],
      ),
    ],
  },
  {
    direction:
      'Read the bus from the outside in. Work out what the September visitors find and what they still need to know.',
    cut: 'The investigators have a body and a handful of belongings. In South Dakota, a man at a grain elevator remembers a worker called Alex.',
    objects: [
      object(
        'leaf',
        'History of Bus 142',
        'A city bus has no business this far from a bus stop. Follow the three jobs it did.',
        'Turn the history card',
        ['Transit', 'The vehicle begins as a Fairbanks bus.'],
        ['Road work', 'A construction crew turns the bus into living quarters.'],
        ['Trail shelter', 'When the project is over, the bus stays put.'],
      ),
      object(
        'handle',
        'The appeal found at the bus',
        'The visitors meet the writer first through a note outside. Open it before you consider what the hunters find inside.',
        'Unfold the note',
        ['Outside', 'The handwriting is a plea to anyone passing.'],
        ['Inside the fold', 'The writer describes weakness and says he is out gathering berries.'],
      ),
      object(
        'pair',
        'The surviving records',
        'Lay out what survived beside what the investigators needed for an identification.',
        'Lay out the records',
        ['Film and journal', 'Pictures and writing preserve parts of the traveler’s stay.'],
        [
          'Identification',
          'The investigators still have to establish whose pictures and writing these are.',
        ],
      ),
    ],
  },
  {
    direction:
      'Piece together the life Wayne Westerberg knew in Carthage, then work backward to the name on the college account.',
    cut: 'Westerberg knows where Alex had his mail sent. To find the start of that road, Krakauer follows a car that never left the desert.',
    objects: [
      object(
        'pair',
        'Wayne Westerberg’s account',
        'A hiring decision explains why Alex stays. A court case explains why he leaves.',
        'Put the accounts together',
        ['The job', 'Wayne can depend on Alex to finish unpleasant work at the elevator.'],
        ['The interruption', 'Wayne’s jail sentence cuts off the work. Alex moves on.'],
      ),
      object(
        'handle',
        'The gift to Westerberg',
        'A traveler can leave a book behind by accident. Look inside this one.',
        'Open the front cover',
        ['The jacket', 'A copy of War and Peace.'],
        ['The inscription', 'A gift for Westerberg. Chris keeps the connection by letter.'],
      ),
      object(
        'leaf',
        'College and family records',
        'Before anyone called him Alex, there was a college fund in Chris McCandless’s name. Follow its last transaction.',
        'Turn the account card',
        ['Atlanta', 'Chris graduates from Emory in 1990.'],
        ['Oxfam America', 'More than $24,000 left in his college fund goes to charity.'],
        ['On the road', 'He takes the name Alexander Supertramp.'],
      ),
    ],
  },
  {
    direction:
      'Start with the Datsun in the wash. Trace the journey that goes on after the engine stops.',
    cut: 'The car stays in Nevada. The man who left it turns up in Bullhead City, holding down a job under his own name.',
    objects: [
      object(
        'handle',
        'The Datsun at Lake Mead',
        'Rangers looking for plants come upon something underneath a tarp. Pull it back.',
        'Draw back the tarp',
        ['Canvas', 'The covering hides a car in the wash.'],
        [
          'Engine bay',
          'Floodwater soaked the engine. Repeated attempts to start it depleted the battery.',
        ],
      ),
      object(
        'handle',
        'Jan Burres’s correspondence',
        'One side puts Chris out on the road. Turn the card to see who he kept writing to.',
        'Turn the postcard',
        ['On the road', 'Chris is traveling the northern California coast.'],
        [
          'The recipient',
          'Jan Burres and Bob had offered him a ride. The correspondence outlasted the trip.',
        ],
      ),
      object(
        'route',
        'The canoe journey',
        'Trace the trip recorded in the canoe journal. Follow the water south until Chris needs someone else’s bearings.',
        'Trace the waterway',
        ['Colorado River', 'He buys a canoe and heads south.'],
        ['Mexico', 'The waterways lose their clear course.'],
        ['Gulf of California', 'Duck hunters help him find the way through.'],
      ),
    ],
  },
  {
    direction:
      'Spend a shift with the Chris his coworkers saw. Compare that version of him with the bookseller Jan knew at the Slabs.',
    cut: 'The paperback table folds up. Near the Salton Sea, an older man gives Chris a lift and keeps thinking of him long after the ride.',
    objects: [
      object(
        'handle',
        'Bullhead City employment',
        'At the counter in Bullhead City, even the name is different from the one Wayne first heard. Check the name used for work.',
        'Turn the time card',
        ['At the grill', 'His coworkers remember a slow, deliberate pace.'],
        ['On the payroll', 'He uses his real name, Chris McCandless.'],
      ),
      object(
        'route',
        'Charlie’s account and Jan’s letters',
        'A borrowed place to sleep connects a working town to a desert camp. Trace the change of address.',
        'Follow the move',
        ['Bullhead City', 'Chris works regular shifts.'],
        ['Charlie’s trailer', 'A local man shows him an empty place to stay.'],
        ['The Slabs', 'After writing to Jan, Chris appears at her camp.'],
      ),
      object(
        'leaf',
        'Jan Burres’s flea-market stand',
        'Look along the table Jan put Chris in charge of. Notice what he does when a shopper stops.',
        'Move along the table',
        ['A jumble of books', 'Chris takes an interest in sorting the paperbacks.'],
        ['Jack London', 'He especially wants people to read London.'],
        ['The shoppers', 'Jan sees a lively salesman, a side his coworkers hardly knew.'],
      ),
    ],
  },
  {
    direction:
      'Read Chris’s travels on a strip of leather. Then find out how an unanswered offer changes the life of the man who taught him.',
    cut: 'Franz waits at the campsite. Chris goes back to a grain elevator in South Dakota with a deadline in mind.',
    objects: [
      object(
        'light',
        'Leatherwork taught by Ronald Franz',
        'Let light fall across the carved strip. Chris has put his journey into a skill Franz taught him.',
        'Rake light over the belt',
        ['Unworked leather', 'Franz teaches Chris how to tool leather.'],
        ['Cut lines', 'The motifs record places and events from Chris’s travels.'],
      ),
      object(
        'pair',
        'Franz’s account of a car ride',
        'Listen to the offer from the driver’s seat, then take up the reply from the passenger’s.',
        'Hear both sides',
        ['Franz', 'He asks to adopt Chris as his grandson.'],
        ['Chris', 'He puts the question off until he gets back from Alaska.'],
      ),
      object(
        'route',
        'Franz’s letter and campsite',
        'Trace the trip Franz makes after Chris urges him to leave his old routine.',
        'Trace Franz’s move',
        ['Home', 'Chris writes to urge a change.'],
        ['Storage', 'Franz puts his possessions away.'],
        ['The campsite', 'He moves to the spot Chris had occupied and waits.'],
      ),
    ],
  },
  {
    direction: 'Find the promise Chris makes about the harvest. Read his goodbyes alongside it.',
    cut: 'The people in Carthage remember a goodbye. Strangers reading about it afterward have a much easier time deciding what kind of man he was.',
    objects: [
      object(
        'pair',
        'Westerberg’s harvest crew',
        'Read the same job from opposite ends of the growing season.',
        'Compare the seasons',
        ['Spring', 'Chris works for his Alaska money and promises to return.'],
        ['Harvest', 'Wayne has counted on him. His place on the crew stays empty.'],
      ),
      object(
        'handle',
        'Gail Borah’s supper table',
        'At this table, Gail heard Chris speak about someone he loved. Pull up a place.',
        'Draw up a chair',
        ['At supper', 'Gail invites Chris to eat with the group. Sometimes he cooks.'],
        ['In conversation', 'When he speaks about his sister Carine, Gail hears his affection.'],
      ),
      object(
        'leaf',
        'The last night and the mail from Alaska',
        'A postcard cannot carry the sound of the piano in Carthage. Read it after the people who saw him off have had their say.',
        'Turn to the next goodbye',
        ['The piano', 'Chris plays on his last night in town.'],
        ['Gail', 'He cries as he says goodbye to her.'],
        ['Alaska', 'In his farewells he acknowledges the possibility of dying out there.'],
      ),
    ],
  },
  {
    direction:
      'Open three earlier Alaska cases. Keep each man’s experience and intentions in his own file.',
    cut: 'These three lives complicate the verdict on Chris. For the next comparison, Krakauer leaves Alaska for the canyons of Utah.',
    objects: [
      object(
        'pair',
        'Gene Rosellini’s Alaskan experiment',
        'Put Rosellini’s original question beside his own verdict on the years he spent testing it.',
        'Compare the two accounts',
        ['The question', 'Could he live using tools and methods drawn from earlier societies?'],
        ['His verdict', 'After years near Cordova, he judged the experiment a failure.'],
      ),
      object(
        'route',
        'John Mallon Waterman’s climbing record',
        'Follow Waterman from one Alaskan mountain to the next. His earlier climbing matters to this comparison.',
        'Trace the climbing record',
        ['Mount Hunter', 'Waterman completes an extraordinary solo ascent.'],
        ['Denali', 'He later sets out on another mountain.'],
        [
          'The disappearance',
          'He never returns. His experience makes a simple dismissal difficult.',
        ],
      ),
      object(
        'leaf',
        'Carl McCunn’s journal',
        'For the photographer at the lake, the critical part of a flight takes place before the plane ever arrives.',
        'Turn the flight card',
        ['The outward flight', 'McCunn flies in with supplies.'],
        ['The pickup', 'He assumes a flight will take him out.'],
        ['The journal', 'He comes to understand that the return flight was never secured.'],
      ),
    ],
  },
  {
    direction:
      'Follow Everett Ruess as far as the record reaches. Mark where the searchers lose his trail.',
    cut: 'Ruess’s family never gets a certain answer. In Fairbanks in 1992, a news story begins to put a name to another missing traveler.',
    objects: [
      object(
        'pair',
        'The writings of Ruess and McCandless',
        'Put the two travelers’ accounts of the road side by side. There are nearly sixty years between them.',
        'Compare the writers',
        ['Everett Ruess', 'He writes home about the beauty and danger of his travels.'],
        [
          'Chris McCandless',
          'His own writing also gives Krakauer a way to hear what the journey meant to its author.',
        ],
      ),
      object(
        'light',
        'The carving at Davis Gulch',
        'Move light across the sandstone to pick out the name. Ruess’s father offers a possible literary source.',
        'Light the carving',
        ['In shadow', 'The cut marks are difficult to distinguish.'],
        ['In raking light', 'The name is Nemo. His father thinks of the captain in Jules Verne.'],
      ),
      object(
        'handle',
        'The search in Davis Gulch',
        'Take a closer look at the corral. The animals settle one part of the story and leave the larger question open.',
        'Look inside the corral',
        ['The enclosure', 'Searchers find a makeshift corral.'],
        ['The animals', 'Both burros are there. What happened to Ruess remains uncertain.'],
      ),
    ],
  },
  {
    direction:
      'Follow the identification from a news report to a tax form to a photograph in Virginia.',
    cut: 'The family now has the news from Alaska. Krakauer goes to Maryland to hear about the years before Chris called himself Alex.',
    objects: [
      object(
        'pair',
        'Gallien’s call to investigators',
        'Check the piece of the report Gallien recognizes against the address he remembers.',
        'Compare the leads',
        ['The hitchhiker', 'Gallien recognizes the traveler he drove to the trail.'],
        [
          'South Dakota',
          'He repeats what Alex told him. The lead points investigators away from the family.',
        ],
      ),
      object(
        'leaf',
        'Wayne Westerberg’s employment records',
        'Wayne goes looking after a harvest worker hears the report on the radio. Follow the search through the paperwork.',
        'Leaf through the forms',
        ['Radio report', 'The description reaches the crew.'],
        ['Grain elevator', 'Wayne goes back to the employment forms.'],
        ['Legal name', 'One form carries Chris McCandless’s real name and identifying number.'],
      ),
      object(
        'light',
        'Sam McCandless’s identification',
        'The picture has traveled from Fairbanks by fax. Let the portrait resolve before following Sam to his parents’ door.',
        'Resolve the portrait',
        ['Transmission', 'A photograph reaches Sam in Virginia.'],
        [
          'Recognition',
          'Sam recognizes his younger half brother. He and his wife take the news to Maryland.',
        ],
      ),
    ],
  },
  {
    direction:
      'Listen for the different kinds of risk in Walt’s family stories and in the memories of Chris’s teammates.',
    cut: 'The boy who wanted to keep climbing grows up. After high school, a visit to California changes what he knows about his father.',
    objects: [
      object(
        'pair',
        'Walt’s memory of a family hike',
        'The father and son look up at the same mountain. Set their decisions next to each other.',
        'Compare the decisions',
        ['Walt', 'He decides it is time to turn the family back.'],
        ['Chris', 'The boy wants to keep going. Walt remembers how keen he was to climb higher.'],
      ),
      object(
        'route',
        'Cross-country team recollections',
        'Trace the kind of practice Chris designed when he was captain. The way home is part of the exercise.',
        'Trace the practice run',
        ['Starting line', 'The team sets off together.'],
        ['Unfamiliar ground', 'Chris leads the runners off known routes.'],
        ['The return', 'The runners have to work out how to get back.'],
      ),
      object(
        'handle',
        'Recollections from Washington, D.C.',
        'Follow the food past the family table. Chris sometimes spends an evening carrying it to people on the street.',
        'Pass the meal across',
        ['At home', 'His anger about poverty is familiar to people who know him.'],
        ['In Washington', 'He brings meals to people living on the streets.'],
      ),
    ],
  },
  {
    direction:
      'Put the graduation gift beside the California trip. Walt and Chris come home from that summer knowing different things.',
    cut: 'Chris keeps that discovery from his parents. Carine, who once heard so much from him, is left to remember him after Alaska.',
    objects: [
      object(
        'light',
        'Walt’s graduation gift',
        'Bring the eyepiece into focus. This time the graduate is the person giving the present.',
        'Focus the telescope',
        ['Graduation', 'Chris is about to leave home.'],
        ['The recipient', 'He gives Walt a telescope and thanks him.'],
      ),
      object(
        'pair',
        'The trip to California',
        'Read the trip from both ends. Only one person returns knowing what Chris heard about his father.',
        'Compare what each knew',
        [
          'Chris',
          'He learns that Walt’s relationship with his first wife continued after he started a family with Billie.',
        ],
        [
          'His parents',
          'Chris does not tell them of the discovery. They see his anger without knowing its source.',
        ],
      ),
      object(
        'leaf',
        'The Emory student newspaper',
        'Turn from the public page to the private correspondence. The volume of Chris’s voice changes with his audience.',
        'Turn the college page',
        ['Public issues', 'Chris writes forceful opinions for the student paper.'],
        ['Home', 'His parents hear less about his life.'],
        ['Graduation', 'When he leaves after college, they do not know where he has gone.'],
      ),
    ],
  },
  {
    direction:
      'Stay with Carine’s account. Follow the things she and her family carry home from Alaska.',
    cut: 'The family can look at the pictures. To explain why he recognizes something in Chris’s ambition, Krakauer has to tell a story about himself.',
    objects: [
      object(
        'pair',
        'Carine’s memory of Buck',
        'Separate a memory about the family dog from the question Carine asks herself later.',
        'Listen to Carine’s account',
        ['What she remembers', 'Chris loved Buck.'],
        [
          'What she wonders',
          'She imagines he might have been more careful with the dog along. It remains a sister’s question.',
        ],
      ),
      object(
        'route',
        'Carine and Sam’s journey',
        'Follow the journey of the knapsack quietly. Carine and Sam are going to bring their brother home.',
        'Trace the return',
        ['The news', 'The family learns about Chris.'],
        ['Alaska', 'Carine and Sam collect his belongings and ashes.'],
        ['Home', 'Carine carries his ashes in her knapsack.'],
      ),
      object(
        'light',
        'Billie looking at the photographs',
        'Bring the developed film into the light. Consider what a mother can see in a picture taken far from home.',
        'Bring the film to light',
        ['The film', 'There are photographs from his last weeks.'],
        ['The prints', 'Billie can finally see where he was. Why he went is harder to read.'],
      ),
    ],
  },
  {
    direction:
      'Follow Krakauer onto the ice. Keep track of the help behind his solo climb and the place where he turns back.',
    cut: 'Krakauer gets off the face and back to his tent. He still wants the summit.',
    objects: [
      object(
        'route',
        'Krakauer’s account of his own climb',
        'Plot the trip made by a twenty-three-year-old carpenter. For the first time, the young man in the record is the author.',
        'Trace the passage',
        ['Working life', 'Krakauer leaves his carpentry work.'],
        ['Petersburg', 'He rides north on a salmon boat.'],
        ['Devils Thumb', 'He heads for a summit he hopes will give his life direction.'],
      ),
      object(
        'light',
        'Krakauer at his ice camp',
        'Search the sky above camp. A delivery is overdue, and the climber is counting on someone he cannot see.',
        'Search for the supply plane',
        ['Waiting', 'Krakauer worries about the arranged delivery.'],
        ['Delivery', 'The supplies finally arrive. A solo climb has depended on other people.'],
      ),
      object(
        'handle',
        'The first attempt on the face',
        'Follow the line of ice upward. Stop where the surface Krakauer is counting on gives out.',
        'Follow the thinning ice',
        ['Lower face', 'He has gained hard-won ground.'],
        ['The retreat', 'The ice thins until he cannot safely continue. He reverses his climb.'],
      ),
    ],
  },
  {
    direction:
      'Follow Krakauer down from the mountain as well as up it. See what the summit actually changes.',
    cut: 'Krakauer comes home. That is one difference he cannot explain away when he takes up Chris’s story again.',
    objects: [
      object(
        'light',
        'The tent borrowed from Krakauer’s father',
        'Let light through the fabric. An accident at camp has damaged something that belongs to his father.',
        'Backlight the tent cloth',
        ['Shelter', 'Bad weather keeps Krakauer in camp.'],
        [
          'The scorched fabric',
          'He accidentally sets part of the tent alight while cooking. The memory leads back to his father.',
        ],
      ),
      object(
        'route',
        'Krakauer’s second line of ascent',
        'Trace the change of line. The route he set out to climb and the one that finally goes are different.',
        'Trace the second attempt',
        ['First face', 'The original line has defeated him.'],
        ['Another route', 'He tries a different approach.'],
        ['Summit', 'This time he reaches the top.'],
      ),
      object(
        'pair',
        'Krakauer’s account of coming home',
        'Put the summit beside an ordinary workday in Boulder. This is where Krakauer measures what his climb accomplished.',
        'Compare the two days',
        ['On the mountain', 'He has done something he once thought might transform him.'],
        [
          'Back at work',
          'The same life waits in Boulder. He remembers how much his survival owed to chance.',
        ],
      ),
    ],
  },
  {
    direction:
      'Go back to the Teklanika in spring, then in July. Between those two crossings lies most of Chris’s time at the bus.',
    cut: 'Chris turns back. A year later, another party walks toward the same water carrying a different map.',
    objects: [
      object(
        'leaf',
        'Chris’s Alaska journey',
        'Follow the trail across the thaw. The bus changes from a place Chris reaches to the place he lives.',
        'Turn the trail record',
        ['The approach', 'Chris crosses the Teklanika in spring.'],
        ['Early May', 'He comes across Bus 142.'],
        ['The thaw', 'Difficult ground makes it hard to keep moving. The bus becomes a base.'],
      ),
      object(
        'handle',
        'Chris’s journal after the moose',
        'Open the journal to the account of the moose. Chris records what it meant to him when the meat spoiled.',
        'Open the journal',
        ['The animal', 'Chris kills a moose.'],
        [
          'The entry',
          'His efforts to preserve the meat fail. He writes of his distress at the waste.',
        ],
      ),
      object(
        'pair',
        'Two visits to the Teklanika',
        'Lay the two river conditions over one another. The place has the same name both times.',
        'Compare the waterlines',
        ['Spring', 'Chris wades across on his way in.'],
        ['July', 'Meltwater has swollen the river. On his way out, Chris turns back.'],
      ),
    ],
  },
  {
    direction:
      'Approach the river with Krakauer’s party. Check which claims a better map and a photograph can actually settle.',
    cut: 'Krakauer’s party gets inside the bus. For the final weeks, the investigation returns to the pages and pictures Chris left there.',
    objects: [
      object(
        'light',
        'The map carried by Krakauer’s party',
        'Examine the detail on the later party’s map. Their knowledge of this river comes from a different starting point.',
        'Bring the map detail into focus',
        ['The river', 'Chris had faced a dangerous crossing here.'],
        [
          'Survey station',
          'Krakauer’s party locates a cable and basket. Chris apparently never knew they were there.',
        ],
      ),
      object(
        'pair',
        'The identification in Chris’s photographs',
        'Check the early identification against the photographs. Here one claim can actually be corrected.',
        'Compare report and photograph',
        [
          'Early reports',
          'Some people, including Krakauer, suggested the animal had been a caribou.',
        ],
        ['The photographs', 'The images establish that Chris had indeed killed a moose.'],
      ),
      object(
        'handle',
        'The work boots inside Bus 142',
        'Turn the boot to the identifying mark. You have already met the man who brought this pair to the road.',
        'Turn the boot',
        ['In the bus', 'Krakauer finds a familiar pair of work boots.'],
        ['Gallien’s name', 'They are the boots Jim Gallien gave Chris on that last ride.'],
      ),
    ],
  },
  {
    direction:
      'Read the small record of the final weeks. Keep Chris’s own words, the medical finding and Krakauer’s interpretation distinct.',
    cut: 'The last photograph stays behind. When the bus comes into view again, Chris’s parents are arriving by air.',
    objects: [
      object(
        'handle',
        'A mark in Doctor Zhivago',
        'Open the novel to the marked passage. What Chris writes there matters as much as what Krakauer later makes of it.',
        'Open to the margin',
        ['Printed page', 'A passage considers life with others.'],
        [
          'The margin',
          'Chris’s note leads Krakauer to wonder whether he had changed his mind about solitude.',
        ],
      ),
      object(
        'pair',
        'The journal and the investigation',
        'Put the entry about seeds beside the later findings. These records answer different questions.',
        'Compare the records',
        ['Chris’s entry', 'Weak and struggling, Chris blames seeds he has eaten.'],
        [
          'The investigation',
          'Probable starvation is the medical finding. The possible role of seeds is a further question.',
        ],
      ),
      object(
        'light',
        'Chris’s final photograph',
        'Bring the last frame up slowly. He holds a farewell in his hand.',
        'Bring up the last frame',
        ['The camera', 'Chris sets up a final photograph of himself.'],
        [
          'The farewell',
          'He faces the camera holding a message. No one reaches him before his death in August.',
        ],
      ),
    ],
  },
  {
    direction:
      'Walk through the bus with Walt and Billie. Notice the ordinary thing she recognizes and what the two of them leave behind.',
    cut: 'The helicopter lifts off. The plaque, the suitcase and a mother’s request stay behind at the bus.',
    objects: [
      object(
        'light',
        'Billie’s memory of the Annandale kitchen',
        'Turn the handle into the light. Billie knows the pattern before anyone needs to explain it.',
        'Catch the pattern in the light',
        ['In the bus', 'There is a spoon among Chris’s things.'],
        ['The pattern', 'Billie recognizes it from the kitchen at home.'],
      ),
      object(
        'handle',
        'Walt’s visit to Bus 142',
        'Look just inside the doorway. Walt has brought something small to mark the place where his son lived.',
        'Look inside the doorway',
        ['At the entrance', 'Walt walks through the shelter his son occupied.'],
        ['The memorial', 'He installs a small brass plaque inside the doorway.'],
      ),
      object(
        'leaf',
        'The suitcase Billie leaves',
        'Look through the things left for the next person who comes to the bus. End with the request.',
        'Look through the suitcase',
        ['Supplies', 'Billie leaves provisions for someone else.'],
        ['A Bible', 'Among the things she leaves is a Bible from Chris’s childhood.'],
        ['A request', 'She asks a future traveler to call their parents.'],
      ),
    ],
  },
];

export const encounterFor = (chapter: number, index: number): Examination =>
  edits[chapter - 1].objects[index];
export const chapterDirection = (chapter: number) => edits[chapter - 1].direction;
export const chapterCut = (chapter: number) => edits[chapter - 1].cut;
