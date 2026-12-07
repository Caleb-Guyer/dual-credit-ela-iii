# Dual Credit ELA III

A browser game collection for Dual Credit English Language Arts III. The launch screen lets you choose a work; each campaign has its own progress and learning tools.

**[Play the collection](https://caleb-guyer.github.io/dual-credit-ela-iii/)**

## Into the Wild · Trailhead

[Play the expedition](https://caleb-guyer.github.io/dual-credit-ela-iii/#into-the-wild). Follow Jon Krakauer’s book through all 18 chapters and the epilogue. Walk around Gallien’s pickup, Westerberg’s grain elevator, the river, and Bus 142 in first person. Each chapter opens with the time and place, gives you three objects to investigate, and closes with a narrative transition and three review questions. Turn an object in your hands, compare records, trace a route, and leaf through reconstructed documents. The evidence desk and 19 additional chapter activities are available from the pause menu.

Use WASD to walk, Shift to run, and drag or use the arrow keys to look. Press E to examine an object, M to open the scene map, C to lift the field camera, F to take a photograph, and Esc to pause. Touch controls support movement, camera rotation, examination, and assisted travel. When WebGL is unavailable, the illustrated trail supports the same discoveries and reviews.

Keep a contact print from each chapter in your field journal. Checkpoints, field notes, the latest review, and best scores save in this browser. Existing campaign saves carry over. The soundtrack includes original plucked-string music, environmental sound, and footsteps. The three photographs on the title screen document Paxson Woelber’s 2007 Alaska trip. They are credited and linked under Sources & credits.

**New: [One Night in Concord · Civil Disobedience](https://caleb-guyer.github.io/dual-credit-ela-iii/#concord)**

## One Night in Concord

![A conversation on Concord’s common](docs/screenshots/concord-conversation.png)

A first-person 3D exploration and argument game based on Thoreau’s complete 1849 essay. Walk through a lantern-lit village, a tax-office street, a county jail cell, and the road home at dawn. Articulated townspeople notice an approach, acknowledge one person at a time, and settle back to work when you leave. Familiar speakers meet your return warmly, and an interrupted conversation resumes its words as well as its argument. Movement eases into a walk, slides along obstacles, and follows the boards of the bridge; reduced motion removes the walking sway.

Twelve encounters make the objects part of play: pull a printing-press lever, turn a ledger page, draw a jail latch, write with a quill, listen at a barred window, and sit by the river. Each takes a few short actions and leaves time to read its consequence before opening the related passage. The poll-tax encounter follows Thoreau’s refusal; a payment preview explains the difference without changing his historical decision.

The town also has places to linger: draw water at the pump, ring the shop bell, unbar the garden gate and walk inside, or open a cooper’s shutter to see the workbench beyond. These small actions happen in the world, with a short prompt and moving objects. They are optional and do not award evidence or reading-practice credit.

Debates happen with the townspeople in the 3D scene. Find the scene’s three passages, approach its character, and begin talking. Their words appear beside them while they look at you, speak, listen, and react. Brows, eyelids, gaze, and shaped mouths convey curiosity, doubt, thought, and warmth. Elias offers an expansive argument; the collector measures his gestures; the jailer stays reserved; the morning reader is welcoming. Hands rest between phrases, reactions settle after an acknowledgment, and a character looks down while you consult the notebook. Choose a reply, then leaf through supporting quotations in that notebook. A mistaken argument gets a character’s response and an optional reading explanation. You can step away and return to the same exchange; the conversation ends with an in-world farewell rather than a quiz-results screen. Reduced motion keeps the expressions and poses while removing repeated animation.

The study desk is available from the title or during play:

- **72 questions across eight topics**, including close-reading details, rhetoric, vocabulary, conscience, majority rule, complicity, taxes, prison, and the essay’s ending.
- Adaptive ten-question practice, missed-question review, selected-topic review, and a balanced **24-question rehearsal** that reveals answers after completion.
- A reason for **every answer option**, supporting passages, complete answer reports, and topic mastery tracked separately from campaign completion.
- The full **51-paragraph/verse-block essay**, searchable with paragraph jumps, plus an evidence journal. Paragraph numbers are internal references rather than classroom page numbers.
- Keyboard and touch controls, original footsteps and object sounds, optional night ambience, reduced motion, separate device-local saving, and a playable fallback if WebGL is unavailable.

| Action                 | Controls                                                                                                                   |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Walk                   | WASD or arrows; hold Shift to move faster. Touch uses the direction buttons.                                               |
| Look                   | Drag the scene, or select Free look for mouse movement. Q/R turn; PageUp/PageDown look up/down. Escape releases Free look. |
| Start an encounter     | E near an object, or select its on-screen prompt.                                                                          |
| Start a debate         | Find the scene’s three passages, approach its character, and press E to talk.                                              |
| Handle an object       | Follow the action button: press E, hold E for the short gesture, or use the button. Releasing a hold lets you try again.   |
| Choose a reply         | Select a reply or use its number key. During a debate, turn notebook pages and use the quotation that supports your reply. |
| Directions and reading | H shows directions; J opens the notebook. Closing it restores your position and view.                                      |
| Step away or pause     | Escape leaves an encounter; otherwise it pauses. The Pause button is also available.                                       |
| Reading practice       | 1–4 select an answer; Enter continues. Quizzes have no time limit or campaign requirement.                                 |

Options save **World sounds** and **Night ambience** separately. Footsteps change between road, wood, and stone; paper, the press, coins, the latch, and the quill have their own sounds. Ambience adds quiet wind and distant calls. Everything is synthesized locally with Web Audio and works without downloads or a sound service. All actions remain readable with sound off.

Dialogue, encounter staging, and scenery are original adaptations; evidence quotations and factual answers refer to the essay. The game evaluates understanding of Thoreau’s position, not personal political agreement. Coverage uses the full essay; match your teacher’s assigned excerpt and notes when preparing for a classroom quiz. [Source and adaptation outline](docs/concord-source-outline.md).

## The collection

| Work               | Campaign                                                                                              | Scope                                                                              |
| ------------------ | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Benjamin Franklin  | [The Path to Print](https://caleb-guyer.github.io/dual-credit-ela-iii/#home)                          | The supplied Part One PDF; 12 combat levels and optional detailed study            |
| Frederick Douglass | [A Voice Unbroken](https://caleb-guyer.github.io/dual-credit-ela-iii/#douglass)                       | Chapters I–III of the 1845 _Narrative_; three mission genres and a final challenge |
| Frederick Douglass | [A Voice Unbroken · Part II](https://caleb-guyer.github.io/dual-credit-ela-iii/#douglass-4-8)         | Chapters IV–VIII; five first-person 3D games with bundled voices                   |
| Frederick Douglass | [A Voice Unbroken · The Final Act](https://caleb-guyer.github.io/dual-credit-ela-iii/#douglass-9-end) | Chapters IX–XI and Appendix; 21 playable story scenes                              |

![ELA III course collection](docs/screenshots/ela-hub.png)

The repository is **dual-credit-ela-iii**. `#home` opens Franklin; `#douglass` opens Chapters 1–3; `#douglass-4-8` opens Chapters 4–8; `#douglass-9-end` opens the ending. The root address and `#course` open the collection.

## Douglass Chapters 9–end: The Final Act

[Play the final campaign](https://caleb-guyer.github.io/dual-credit-ela-iii/#douglass-9-end).

Four selectable first-person 3D sections complete the **1845 Narrative**. The book has eleven numbered chapters; the fourth section is the **Appendix**, not an invented Chapter XII.

| Section                         | Playable arc                                                                                                                                                                    |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| IX · Under the same roof        | Search Thomas Auld’s kitchen, examine religious hypocrisy, follow the horse’s trail for food, and leave for Covey.                                                              |
| X · A voice unbroken            | Gather wood, watch the Chesapeake, meet Sandy, stand your ground, teach a hidden class, plan the unsuccessful canoe attempt, face separation in jail, and work at the shipyard. |
| XI · My own name                | Leave the wage contract, find Ruggles’s shelter, meet Nathan Johnson, deliver oil cargo, work for your own household, and speak at Nantucket.                                   |
| Appendix · Truth, love, justice | Examine the difference between faith and slaveholding religion, connect the parody’s irony, and carry the final pledge forward.                                                 |

- **21 scenes**, changing 3D settings, resource searches and deliveries, six timing activities, short animated dialogue, cinematic character framing, original music and environmental sound.
- **137 new bundled synthetic speech clips**, including Douglass’s narration, Sandy, Ruggles and Nathan’s source-backed retellings, decisions and quiz explanations. All factual speech is labeled and cited. Spoken lines can auto-advance; replay, mute and captions are available.
- **42 multiple-choice questions**. Each finished section draws five questions; the **20-question final challenge** draws five from each section. Results show score, grade, section strengths, explanations and missed-answer review. Exams and quizzes are available without story locks.
- Separate save key: `ela-iii-douglass-9-end-v1`. Checkpoints, chapter completion, best scores, missed questions, recent exam scores and preferences survive reload. Resetting this unit requires confirmation.
- Keyboard and touch movement; a compact compass points to remaining supplies before the story objective. Timing challenges keep earlier successful hits and allow unlimited retries. Reduced motion offers untimed input.

All **90 paragraphs** of IX, X, XI and the Appendix were read and bundled in `src/douglass-final/source.json`, including the certificate, verse, footnotes and final signature. [The detailed source outline](docs/douglass-final-source-outline.md) records the chronology, people, ideas, events and adaptation decisions. The complete text is readable inside the campaign. **The successful escape method is deliberately withheld**, as it is in the book; the story resumes in New York. Sandy’s root is reported as his belief, and the Appendix preserves Douglass’s distinction between Christianity and religious support for slavery.

Scenery, supply locations, delivery counts, walking routes and timing beats are original game illustrations. They do not change historical outcomes or claim to reproduce an exact site. The scene changes represent different places and times, rather than a geographically continuous street. Voice assets share the locally generated speech system and [credits](public/douglass-next/VOICE-CREDITS.txt) with Chapters 4–8.

![The final Douglass campaign](docs/screenshots/douglass-final-11.png)

## Douglass Chapters 4–8: A Voice Unbroken, Part II

[Play the five 3D chapters](https://caleb-guyer.github.io/dual-credit-ela-iii/#douglass-4-8).

A separate, first-person **Three.js / WebGL** campaign. Each chapter has its own world and saved checkpoint; all five are selectable from the start.

Software graphics drivers automatically use a lighter resolution and lighting path. Hardware-accelerated browsers retain full resolution and shadows.

| Chapter                        | World and activity                                                                        |
| ------------------------------ | ----------------------------------------------------------------------------------------- |
| IV · What the creek remembers  | Explore a wooded creek and connect testimony about violence and denied justice.           |
| V · Eyes on the horizon        | Walk the sloop, reach Baltimore and guide sheep from the wharf.                           |
| VI · The door in the mind      | Explore the Aulds’ home, practice letters and discover the meaning of Hugh’s objection.   |
| VII · The city is my classroom | Carry bread through city streets, trade for a lesson and decode shipyard timber markings. |
| VIII · No one is property      | Reconstruct the estate division, follow the family story and watch the direction north.   |

- WASD movement, mouse or arrow-key look, Shift sprint, Space jump, E interact. Phone/tablet controls use a movement joystick, drag-to-look, jump and contextual interaction.
- Original low-poly scenery, dynamic lighting, shadows, water, visible hands, a compact objective compass, animated characters and cinematic dialogue framing.
- **42 short story lines and 124 bundled synthetic speech clips**, covering narration, reported character speech, activities and quiz feedback. Automatic dialogue advancement is optional. Captions, replay, mute, reduced motion and look sensitivity are included.
- Original music, wind/water ambience, footsteps and birds. Music and ambience lower under speech. No paid API, speech service, account or audio download beyond the static game assets is required.
- Each completed world opens a **five-question multiple-choice challenge**, drawn from **30 questions** across the five chapters. Results explain missed answers and support retry, replay and progression to the next chapter.
- Separate save key: `ela-iii-douglass-4-8-v1`. Chapter checkpoints, completion, best scores, missed questions and settings persist locally. Resets affect only this unit and require confirmation.

The full **45-paragraph** transcript of Chapters IV–VIII is bundled locally. Every line and question has chapter/paragraph references. [The source and adaptation outline](docs/douglass-4-8-source-outline.md) distinguishes the original account from invented scenery and game mechanics. This is a stylized browser game, not a historical simulation; it does not invent an escape in Chapter VIII. Voices are synthetic performances, not historical or human-actor recordings; see [voice credits](public/douglass-next/VOICE-CREDITS.txt).

![Douglass first-person creek world](docs/screenshots/douglass-4-3d.png)

### Regenerating bundled speech (optional)

The checked-in MP3s are ready to use. For script edits, `node scripts/export-voice.mjs voice-script.json` exports the exact text and casting. Install `kokoro-onnx`, `soundfile` and `imageio-ffmpeg` in a separate Python environment, download the model and voices from the [official model release](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.1), then run:

```sh
python scripts/generate-voice.py --model /path/to/kokoro-v1.0.onnx --voices /path/to/voices-v1.0.bin
```

Only generated clips and their manifest ship with the game. The model and generator are not needed to build or play it.

## Douglass: A Voice Unbroken

An atmospheric story campaign in three perspectives:

1. **A name of my own** — moonlit platforming, double jumps, dashes, and four remembered moments about identity, family separation, and the first encounter with slavery’s violence.
2. **What the songs carry** — a steerable river run with currents, rocks, bonus rings, braking, and a rechargeable surge. Testimony connects plantation wealth, deprivation, the Great House Farm, and the meaning of the songs.
3. **The price of truth** — a first-person raycast estate with a held lantern, cover, moving symbolic veils, an objective compass, and a small map. Inspect the garden, stables, roadside encounter, and surveillance behind enforced silence.

The campaign has **12 story moments**, short animated dialogue, browser narration with replay, original instrumental music that lowers under speech, checkpoints, mission scores, replay, a discovered-story archive, relaxed challenge, and reduced motion. Falls or lost focus return the player to a checkpoint. The final light leads to a **20-question multiple-choice challenge** selected from **36 questions**, balanced across all three chapters. Results include percentage, grade, topic strengths, every missed answer with an explanation and source, and a retry-missed round. Keys 1–4 answer questions without a confidence step.

### Douglass controls

| Mission                    | Keyboard                                                   | Phone/tablet                                         |
| -------------------------- | ---------------------------------------------------------- | ---------------------------------------------------- |
| Moonlit platformer         | A/D move, Space double jump, Shift dash                    | Move, dash, jump buttons                             |
| River navigation           | A/D steer, Shift surge, Space slow                         | Steering, surge, slow buttons                        |
| First-person investigation | WASD move, arrows or drag to look, E inspect, Shift sprint | Direction/turn buttons, drag to look, inspect button |
| Dialogue                   | Reveal/Next, Enter, replay and voice buttons               | The same on-screen controls                          |
| Pause                      | Escape or pause icon                                       | Pause icon                                           |

### Douglass source and adaptation

The primary text is Frederick Douglass’s _Narrative of the Life of Frederick Douglass, an American Slave_ (1845), **Chapters I, II, and III**, from the [Project Gutenberg transcript](https://www.gutenberg.org/files/23/23-h/23-h.htm#link2HCH0001). No Douglass class excerpt was supplied. All three chapters were read before the script and questions were authored. Their complete public-domain text is bundled in `src/douglass/source.json`, so the in-game evidence viewer works without another network request.

Each dialogue line and question has chapter/paragraph references such as `2.11`. The paragraph numbers identify the bundled transcript, not an edition’s printed page numbers. [The source outline](docs/douglass-source-outline.md) records coverage and adaptation decisions. The game distinguishes paraphrase from the brief exact reported exchange in Chapter III, preserves uncertainty about Douglass’s father, and treats the roadside story as a reported account.

Movement challenges, veils, lantern objectives, river navigation, estate geometry, and mission scores are fictional devices. The game does not claim that Douglass made an escape, piloted the Sally Lloyd, or fought a battle in these chapters. Historical violence is recounted through the narrator’s words, without a playable reenactment of abuse. The instrumental music is original, not a reproduction of the historical songs.

## Franklin: The Path to Print

### Part One — The Apprentice

Play as Franklin in a **2D platform adventure**: leap across rooftops, fight ink creatures and defeat each level’s guardian with a new weapon. Twelve chapter worlds turn the supplied Part One excerpt into a playable journey, with original music and study tools available from the menu.

![Franklin platform adventure](docs/screenshots/home.png)

### What is inside

- **12 combat platforming levels**, each with a different weapon: bow, axe, rapier, boomerang, hammer, spear, throwing daggers, crossbow, wind fan, glaive, scatter blaster and comet staff.
- Charging skitters, ranged sentries, flyers and a guardian. Enemies telegraph attacks; weapons have distinct ranges, timing, projectiles, piercing, return hits or area effects. Defeating an encounter opens its barrier.
- Double jumps, air dash, bounce pads, moving platforms, safe checkpoints and optional upper routes. A few health pickups and one temporary power boost reward exploration. There are **no book pickups**.
- **One NPC per level**, with just two short spoken lines explaining the main idea. No quiz interrupts combat or blocks the exit; clear the guardian to advance.
- Original procedural music with chapter variations, weapon and impact sounds, rising combat-combo tones and a saved mute switch. Music lowers automatically during speech.
- **Spoken character conversations** with original animated pixel portraits, letter-by-letter text, moving key words, short lines, replay, skip and Auto/Hold controls. The single guide gives the level’s main idea; the separate quiz, answer explanations and flashcards also have narration.
- A compact health/weapon HUD, keyboard and touch controls, saved chapter progress, combat scores, clear ranks, combos and personal best times for runs started from the beginning. Study tools stay in the menu.
- **272 multiple-choice questions**: specific factual prompts, chronology and relationships. Choose an answer with one click or keys 1–4; it scores immediately, without a confidence rating. Distractors reuse real details from the source bank.
- An optional detailed Story section with **12 chronological chapters, 60 scenes**, and recall trials. Detailed study stays available through the menu.
- **252 source-linked memory cards**, 66 character profiles and an interactive relationship web, a 60-item timeline, and a schematic location map.
- Historical decisions with a separate personal-choice mode; the source’s outcomes stay fixed. Dialogue reconstruction is explicitly labeled paraphrase.
- Quiz: Easy, Normal, Hard, Nightmare, 10/20/40-question rounds and Everything. A separate balanced **20-question Final Exam** spans all 12 chapters and mixes factual detail, relationships, books, places, ideas and chronology, all presented as multiple choice.
- Franklin’s Trouble List, weighted review, due dates, mastery, XP, levels, streaks, combos and eight achievements.
- Flashcards and character, chronology, people, place, publication/book, virtue/idea and obscure-detail drills.
- Browser saves, save export/import, confirmed reset, optional music and speech, reduced motion, large text, keyboard answer controls and mobile navigation.
- Full source PDF and all 27 readable scan images available inside the game. No external fonts, images, accounts or backend. Music is synthesized locally; narration uses the browser’s speech engine.

### Franklin controls

| Action                  | Keyboard              |
| ----------------------- | --------------------- |
| Move                    | A / D or Left / Right |
| Jump / double jump      | Space, W or Up        |
| Dash                    | Shift or X            |
| Attack (hold to repeat) | J, K, F or left click |
| Talk / enter print shop | E or Enter            |
| Pause                   | Escape                |
| Answer a question       | 1 / 2 / 3 / 4         |

Phones and tablets show movement, attack, dash and jump buttons. Hold attack to keep firing or swinging. Ranged weapons assist aim toward nearby enemies in front of Franklin. Dash through danger, watch for an enemy’s warning flash, and use the recovery window to counterattack. Defeat the arena enemies and guardian, then enter the print shop. The next chapter equips its new weapon automatically.

Falls return you to your checkpoint. Checkpoints restore a little health; health pickups restore two hearts. The purple power pickup doubles damage temporarily. Chapter completion awards XP and unlocks its detailed journal cards without putting them in the playfield. Old completed chapters and study progress migrate; old platformer checkpoint positions and best times are reset for the new map layout.

## Play locally

Use Node.js 24 and npm. From this directory:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. For a production preview:

```sh
npm run build
npm run preview
```

The production site is the `dist/` directory. Serve it through HTTP; opening `index.html` directly with a `file:` URL is not supported.

### A suggested study session

1. Take the Final Exam to find weak areas immediately; story completion is not required.
2. Listen to or read missed-answer explanations, check their scans, then use **Retry missed**.
3. Use **Study mode** and the journal’s **Study all entries** to reach every fact without story locks.
4. Try Nightmare details and the chronology drill, then take another Final Exam.

Every question has one accepted choice and immediate feedback. A miss stays on the Trouble List until two consecutive correct answers; three establish mastery. Review weights repeated misses, streaks and elapsed time. The raw source bank retains its original question formats for auditing; the presentation layer converts chronology and matching into short, source-linked choice questions. Existing progress is preserved.

### Spoken learning

Conversations show one short beat at a time. **Reveal** finishes the text animation; **Next** advances; **Replay** repeats the voice. **Auto** advances after speech finishes, while **Hold** waits for you. The speaker button controls narration separately from music. Settings save both preferences. Reduced motion shows the complete line immediately and disables portrait/text animation.

Narration uses available English device/browser voices and prefers local voices. Voice quality and availability vary by device; readable dialogue, skip controls and all gameplay remain available if speech is unsupported. A user gesture starts audio. No API key, voice account or external audio service is configured. Spoken lines preserve the source-backed wording and remain labeled as paraphrases where appropriate.

![Spoken character dialogue](docs/screenshots/dialogue.png)

## Franklin canonical source and accuracy

The only historical source for Franklin is the user-provided **`Franklin Part 1.pdf`**, supplied under that filename even though the request also referred to “Franklin Part 1(2).pdf.” It is 27 scanned PDF spreads covering printed Part One pages 1–53. Every spread was rendered and visually inspected before content authoring. Machine extraction returned no text on all 27 pages.

[The complete page-by-page source outline](docs/source-outline.md) records the extraction before conversion to scenes and questions. Every fact, question, scene, character and location has `sourcePages`. These are **PDF spread numbers 1–27**, not printed book page numbers. Source buttons open the actual scans so the reader can verify details.

No external summaries or biographical sources were used for game facts. Uncertainty and retrospective chronology are preserved. Anonymous names are not supplied from outside knowledge. The later thirteen-virtue program is not inserted into this excerpt. Virtue/idea drills use the reflections actually present in Part One. Editorial material is distinguished from Franklin’s narrative. Platform routes, fantasy weapons, combat, the story guide, ink creatures, jumping abilities, scenery and the original canvas/SVG artwork are playful illustrations, not biographical claims; dialogue is paraphrased, not invented verbatim quotation.

## Publish to GitHub Pages

Repository: [Caleb-Guyer/dual-credit-ela-iii](https://github.com/Caleb-Guyer/dual-credit-ela-iii).

Game collection: [Dual Credit ELA III](https://caleb-guyer.github.io/dual-credit-ela-iii/). GitHub Actions publishes verified updates from `main`; [deployment status](https://github.com/Caleb-Guyer/dual-credit-ela-iii/actions/workflows/deploy.yml) is available in the repository.

The instructions below also support publishing your own copy.

### Windows: prepared publishing script

Install GitHub CLI, then open a new terminal:

```powershell
winget install --id GitHub.cli --exact
gh auth login
```

In this project directory:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\deploy.ps1
```

The script creates the public repository **`dual-credit-ela-iii`** under the authenticated account, or **`dual-credit-ela-iii-game`** if the first name exists. It does not overwrite either existing repository. It pushes `main`, enables Pages with the workflow build type, and prints the actual repository and Pages URLs. The zip download also works: the script initializes and commits a repository when `.git` is absent. Git must have a configured author name and email for that first commit.

### Manual commands (any platform)

After `gh auth login`, initialize and commit only if using an extracted source zip:

```sh
git init -b main
git add .
git commit -m "Build the Dual Credit ELA III game collection"
gh repo create dual-credit-ela-iii --public --source . --remote origin --push
gh api --method POST repos/{owner}/{repo}/pages -f build_type=workflow
```

`gh api` resolves `{owner}` and `{repo}` from the current repository. If the name is taken, substitute `dual-credit-ela-iii-game` in the create command. In GitHub **Settings → Pages → Build and deployment**, the source should be **GitHub Actions**. If the first run began before Pages was enabled, run:

```sh
gh workflow run deploy.yml --ref main
gh run list --workflow deploy.yml
```

The resulting URL is `https://<authenticated-account>.github.io/<repository-name>/`. Vite uses `base: './'`; navigation uses hash routes, so assets and refreshes work under either repository name without a 404 redirect or configuration edit. The deploy workflow verifies the build and browser tests before uploading `dist` to Pages. Pull requests run validation without publishing. The workflow follows [GitHub’s custom Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Verification

```sh
npm run check
npm run test:e2e
```

`check` runs formatting, TypeScript, 60 unit/data/physics/combat/speech-format tests and the production build. The 33 browser tests use installed Microsoft Edge on Windows; on macOS/Linux first run `npx playwright install chromium`. CI installs Chromium and its system dependencies automatically. Its `standard`, `3d`, and `final3d` projects run independently; software graphics settings apply only to the 3D projects.

Final-act tests walk every objective and pickup, complete the timing activities with real button input, finish all four section quizzes, check a 95% final score and corrected mistakes, reload checkpoints, exercise touch controls, verify source access through THE END, and serve the voice assets under the production Pages subpath. Source tests validate all references, withheld escape details, balanced exams and the Appendix distinction.

Douglass tests play all three missions using movement controls, advance every dialogue, complete a 20-question challenge with a deliberate miss, verify the 95% grade, retry the miss, and check saved results. They also cover primary-text references, exact quotations, estate reachability, ray/wall collision, chapter-balanced quiz selection, independent campaign saves, touch input, pause, checkpoint reload, source viewing, and deployed-subpath refresh.

Browser tests play full combat levels with bow, axe, boomerang and comet staff through actual movement/attack inputs, then verify defeated guardians, open barriers, saved progression and the next weapon. They test music, keyboard/touch controls, pause, the single short guide conversation and saved checkpoints. Voice tests verify line reveal, replay, auto/hold, cancellation, music ducking, immediate choice scoring, no confidence step and speech-unavailable fallback. They also cover every screen, 390px mobile overflow, source image viewing, scoring, retries, persistence, confirmed reset, all 60 scenes and 12 chapter trials, and both production repository subpaths. [Validation details](docs/quality-checks.md).

## Project structure

```text
src/
  data/           Facts, questions, chapters, events, people, places, cards
  douglass/       Three-genre campaign, renderer, dialogue, music, quiz, saves, complete chapter transcript and source-cited content
  douglass-next/  Shared 3D movement, worlds, speech, timing activities; Chapters 4–8 content and save
  douglass-final/ Chapters 9–end campaign, original posters, 42 questions, complete source and independent save
  components/     Save provider, accessible dialogs, source viewer, choice questions and animated conversations
  game/           Canvas artwork, weapon loadouts, combat, movement physics, worlds and original music
  pages/          Course hub, Franklin platformer, story journal, quiz/bosses, library tools and settings
  lib/            Choice conversion, speech, grading, adaptive review, saves and tests
  App.tsx         Hash navigation and optional WebMCP integration
  styles.css      Main visual design
  game.css        Study screens and responsive layouts
  platformer.css  Minimal game HUD, title screen, overlays and touch controls
  dialogue.css    Talking portraits, typewriter text and compact speech controls
  course.css      ELA III collection launcher
public/
  source/         Canonical PDF and all 27 scan images
  douglass-next/voice/ Bundled synthetic MP3 dialogue and quiz explanations
  press-room.svg  Original decorative artwork
docs/             Source outline, validation record and screenshots
scripts/          GitHub publishing helper
tests/            Browser journeys and production subpath server
.github/workflows/deploy.yml
```

Built with React, Vite, TypeScript, Three.js/WebGL, Canvas 2D (including the earlier first-person raycaster), Web Audio and CSS. The small runtime icon dependency is Lucide. Progress is tied to this browser and origin: Franklin uses `franklin-path-to-print-v1`; Douglass uses `ela-iii-douglass-v1`. The course hub does not overwrite either save. Douglass resumes from the last completed story moment; completed exams and missed questions save at the result screen. Leaving an unfinished Douglass quiz starts a new round. Franklin’s Settings retain save export/import.

## Content and asset ownership

The interface, code, derived study material and original canvas/SVG artwork and synthesized soundtrack were created for this project. The supplied PDF and rendered scans retain their original attribution; this project does not grant a new license over them. Third-party packages retain their respective licenses.
