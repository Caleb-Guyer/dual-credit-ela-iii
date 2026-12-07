import { mkdir } from 'node:fs/promises';
import { expect, test, type Locator, type Page } from '@playwright/test';
import chapterData from '../../src/wild/chapters.json' with { type: 'json' };
import { SAVE_KEY, blankEntry } from '../../src/wild/save';
import type { Chapter, Question } from '../../src/wild/types';
import { encounterFor } from '../../src/wild/encounters';

const chapters = chapterData as Chapter[];

test('the illustrated trail preserves an investigation when WebGL is unavailable', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
        if (type.startsWith('webgl')) return null;
        return Reflect.apply(getContext, this, [type, ...args]);
      },
    });
  });
  await page.goto('/#into-the-wild');
  await page.getByRole('button', { name: /^Begin expedition/ }).click();
  await page.getByRole('button', { name: 'Enter scene', exact: true }).click();
  await expect(page.locator('.wt-scene')).toHaveAttribute('data-renderer', '2d');
  await visitSite(page, chapters[0], 0);
  const notes = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!).entries[1].found,
    SAVE_KEY,
  );
  expect(notes).toEqual([0]);
});

async function capturePreview(page: Page, name: string) {
  const directory = 'test-results/wild-preview';
  await mkdir(directory, { recursive: true });
  await page.evaluate(async () => {
    await document.fonts.ready;
    const cover = document.querySelector<HTMLImageElement>('.wild-keyart');
    if (cover) await cover.decode();
    window.scrollTo(0, 0);
  });
  await page.screenshot({ path: directory + '/' + name + '.png', animations: 'disabled' });
}

async function examine(page: Page, chapter: Chapter, index: number) {
  const clue = chapter.clues[index];
  const note = page.getByRole('dialog', { name: clue.name, exact: true });
  const spec = encounterFor(chapter.number, index);
  await expect(note.getByText(spec.source, { exact: true })).toBeVisible();
  if (spec.kind === 'pair') {
    for (const [label] of spec.marks)
      await note.getByRole('button', { name: label, exact: true }).click();
  } else if (spec.kind === 'route') {
    for (const [label] of spec.marks)
      await note.getByRole('button', { name: 'Trace ' + label, exact: true }).click();
  } else if (spec.kind === 'leaf') {
    for (let i = 1; i < spec.marks.length; i++)
      await note.getByRole('button', { name: spec.action, exact: true }).click();
    await note.getByRole('button', { name: 'Record the sequence' }).click();
  } else {
    await note.getByRole('slider', { name: spec.action }).press('End');
  }
  await expect(note.getByText(clue.text, { exact: true })).toBeVisible();
  await note.getByRole('button', { name: 'Return to scene', exact: true }).click();
}

async function visitSite(page: Page, chapter: Chapter, index: number) {
  await page.getByRole('button', { name: 'Scene map', exact: true }).click();
  const map = page.getByRole('dialog', { name: 'Scene map', exact: true });
  await map.getByRole('button').filter({ hasText: chapter.clues[index].name }).click();
  await examine(page, chapter, index);
}

async function navigate(page: Page, name: 'Chapters' | 'Field journal') {
  const pause = page.getByRole('button', { name: 'Pause game', exact: true });
  if (await pause.isVisible()) {
    await pause.click();
    await page
      .getByRole('dialog', { name: 'Paused', exact: true })
      .getByRole('button', { name, exact: true })
      .click();
    return;
  }
  const button = page.getByRole('button', { name, exact: true });
  if (!(await button.first().isVisible()))
    await page.getByRole('button', { name: 'Toggle expedition navigation' }).click();
  await button.first().click();
}

async function selectChapter(page: Page, chapter: Chapter) {
  const name =
    chapter.number === 19
      ? 'Epilogue · ' + chapter.place
      : 'Chapter ' + String(chapter.number).padStart(2, '0') + ' · ' + chapter.title;
  await page.getByRole('button', { name, exact: true }).click();
  await page.getByRole('button', { name: 'Enter chapter', exact: true }).click();
}

async function enter3d(page: Page, chapter: Chapter) {
  const enter = page.getByRole('button', { name: 'Enter scene', exact: true });
  await expect(enter).toBeEnabled({ timeout: 45000 });
  await enter.click();
  await expect(
    page.getByRole('heading', { level: 1, name: chapter.title, exact: true }),
  ).toBeVisible();
  const world = page.locator('canvas.wt-world:not(.wt-flat)');
  await expect(world).toBeVisible();
  await expect(page.locator('canvas.wt-flat')).toBeHidden();
  return world;
}

async function activityDesk(page: Page, replay = false) {
  await page.getByRole('button', { name: 'Pause game', exact: true }).click();
  const menu = page.getByRole('dialog', { name: 'Paused' });
  await menu.getByRole('button', { name: replay ? /^Replay activity/ : /^Play activity/ }).click();
  return page.getByRole('dialog', { name: 'Field activity', exact: true });
}

async function fileEvidence(page: Page, chapter: Chapter) {
  for (const clue of chapter.clues) {
    await expect(page.getByRole('heading', { name: clue.name, exact: true })).toBeVisible();
    await page.getByRole('button', { name: clue.tag, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Interpret the findings', exact: true }).click();
}

async function answer(page: Page, q: Question, correct = true) {
  await expect(page.getByRole('heading', { name: q.prompt, exact: true })).toBeVisible();
  const pick = correct ? q.answer : (q.answer + 1) % q.options.length;
  await page
    .locator('.wild-answers')
    .getByRole('button')
    .filter({ hasText: q.options[pick] })
    .click();
  const feedback = page.getByRole('status').filter({ hasText: q.why });
  await expect(feedback).toContainText(
    correct ? 'That fits the evidence.' : 'Revisit this detail.',
  );
}

async function startReview(page: Page, chapter: Chapter) {
  await answer(page, chapter.challenge);
  await page.getByRole('button', { name: 'Start chapter review', exact: true }).click();
}

async function reviewFrom(page: Page, chapter: Chapter, start = 0, missAt = -1) {
  for (let i = start; i < chapter.questions.length; i++) {
    await answer(page, chapter.questions[i], i !== missAt);
    await page
      .getByRole('button', { name: i === 2 ? 'File chapter report' : 'Next question', exact: true })
      .click();
  }
}

async function fitsScreen(page: Page) {
  const { content, width } = await page.evaluate(() => ({
    content: document.documentElement.scrollWidth,
    width: window.innerWidth,
  }));
  expect(content).toBeLessThanOrEqual(width + 1);
}

async function recordSketches(desk: Locator) {
  const current = desk.getByRole('group', { name: 'Current field sketch' });
  const record = desk.getByRole('button', { name: 'Record sketch' });
  const pan = desk.getByRole('button', { name: 'Next sketch' });
  if ((await current.innerText()).trim() === 'The light pack') await pan.click();
  await record.click();
  await expect(desk.getByRole('status')).toContainText("doesn't show the requested detail");
  for (const name of ['The light pack', 'The work boots', 'The camera']) {
    for (let turn = 0; turn < 3 && (await current.innerText()).trim() !== name; turn++) {
      await pan.press('ArrowRight');
    }
    await expect(current).toHaveText(name);
    await record.click();
  }
}

async function arrangeTimeline(desk: Locator) {
  const orderedEvents = [
    'A road crew uses the old bus as lodging.',
    'The project ends and travelers use the shelter.',
    'A weakened traveler puts up an appeal for help.',
    'Visitors discover the body and word reaches the authorities.',
  ];
  const check = desk.getByRole('button', { name: 'Check sequence' });
  await check.click();
  await expect(desk.getByRole('status')).toContainText('Look for this event in position');
  const list = desk.getByRole('list');
  for (const [target, event] of orderedEvents.entries()) {
    const order = await list.getByRole('listitem').allTextContents();
    const position = order.findIndex((label) => label.includes(event));
    expect(position).toBeGreaterThanOrEqual(target);
    for (let i = position; i > target; i--) {
      await list.getByRole('button', { name: 'Move up: ' + event, exact: true }).click();
    }
    await expect(list.getByRole('listitem').nth(target)).toContainText(event);
  }
  await check.click();
}

async function sortArchive(desk: Locator) {
  const files: Record<string, string> = {
    'Takes the dirty jobs at the grain elevator': 'Making a living',
    'Loses work when Westerberg goes to jail': 'Making a living',
    'Gives Westerberg an inscribed novel': 'Making a home',
    'Has his mail sent to Carthage': 'Making a home',
  };
  const slip = desk.locator('.wf-slip');
  for (let i = 0; i < Object.keys(files).length; i++) {
    const label = await slip.locator('strong').innerText();
    const file = files[label];
    expect(file).toBeTruthy();
    const bin = desk.getByRole('button').filter({ hasText: file });
    if (i === 0) {
      const other = file === 'Making a home' ? 'Making a living' : 'Making a home';
      await desk.getByRole('button').filter({ hasText: other }).click();
      await expect(desk.getByRole('status')).toContainText('belongs in a different file');
      await expect(slip).toContainText(label);
      await slip.dragTo(bin);
    } else {
      await bin.click();
    }
    if (i < 3) await expect(slip).toContainText('Loose slip ' + (i + 2) + ' / 4');
  }
}

async function traceRoute(desk: Locator) {
  const route = ['Detrital Wash', 'California coast', 'Colorado River', 'Gulf of California'];
  await desk.getByRole('button', { name: route[3], exact: true }).click();
  await expect(desk.getByRole('status')).toContainText('belongs to a different leg');
  for (const [leg, name] of route.entries()) {
    await expect(desk.getByText('Leg ' + (leg + 1) + ' / 4', { exact: true })).toBeVisible();
    await desk.getByRole('button', { name, exact: true }).click();
    if (leg < 3) await expect(desk.getByRole('status')).toContainText('Marked ' + name);
  }
}

test('all four field activities can be solved and replayed from their chapter trails', async ({
  page,
}) => {
  test.setTimeout(280000);
  const activities = [
    { tool: 'Sketch finder', solve: recordSketches },
    { tool: 'Editing table', solve: arrangeTimeline },
    { tool: 'Archive desk', solve: sortArchive },
    { tool: 'Route plotter', solve: traceRoute },
  ];
  await page.goto('/#into-the-wild');
  await expect(page.getByRole('button', { name: /^Begin expedition/ })).toBeVisible();
  for (const [i, activity] of activities.entries()) {
    const chapter = chapters[i];
    await test.step(chapter.title + ' · ' + activity.tool, async () => {
      await navigate(page, 'Chapters');
      await selectChapter(page, chapter);
      await enter3d(page, chapter);
      if (i === 1) await capturePreview(page, 'desktop-bus');
      const desk = await activityDesk(page);
      await expect(desk.getByText(activity.tool, { exact: true })).toBeVisible();
      await activity.solve(desk);
      await expect(desk.getByRole('status')).toHaveText('Fieldwork complete');
      await desk.getByRole('button', { name: 'Return to trail', exact: true }).click();
      await activityDesk(page, true);
      await expect(desk.getByRole('status')).not.toContainText('Fieldwork complete');
      await desk.getByRole('button', { name: 'Close dialog' }).click();
      await expect(page.getByRole('heading', { level: 1, name: chapter.title })).toBeVisible();
    });
  }
  await page.reload();
  await page.getByRole('button', { name: 'Resume expedition' }).click();
  await activityDesk(page, true);
});

test('the course hub launches a playable trail; notes and review survive a reload and a retake', async ({
  page,
}) => {
  test.setTimeout(260000);
  const chapter = chapters[0];
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(
    `http://127.0.0.1:${process.env.ELA_BUILT_PORT ?? '4174'}/dual-credit-ela-iii/#course`,
  );
  await page.getByRole('link', { name: 'Play Into the Wild', exact: true }).click();
  await expect(page).toHaveURL(/#into-the-wild$/);
  await expect(page.getByRole('button', { name: /^Begin expedition/ })).toBeVisible();
  await capturePreview(page, 'desktop-hero');
  await page.getByRole('button', { name: /^Begin expedition/ }).click();
  const trail = await enter3d(page, chapter);
  await capturePreview(page, 'desktop-trail');
  await trail.focus();
  const first = page
    .getByRole('button')
    .filter({ hasText: 'Examine' })
    .filter({ hasText: chapter.clues[0].name });
  await expect(first).toBeHidden();
  await page.keyboard.down('w');
  try {
    await expect(first).toBeVisible({ timeout: 30000 });
  } finally {
    await page.keyboard.up('w');
  }
  await page.keyboard.press('e');
  const lightPack = page.getByRole('dialog', { name: chapter.clues[0].name, exact: true });
  await expect(lightPack.getByRole('button', { name: 'Turn right', exact: true })).toBeVisible();
  await lightPack.getByRole('button', { name: 'Turn right', exact: true }).click();
  await lightPack.getByRole('button', { name: 'Zoom in', exact: true }).click();
  await capturePreview(page, 'desktop-artifact');
  await page.keyboard.press('Escape');
  await expect(lightPack).toBeHidden();
  expect(
    await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).entries[1].found, SAVE_KEY),
  ).toEqual([]);
  await page.keyboard.press('c');
  await page.getByRole('button', { name: '1×', exact: true }).click();
  await page.getByRole('button', { name: 'Take photograph' }).click();
  const proof = page.locator('.wt-proof img');
  await expect(proof).toBeVisible();
  const exposed = await proof.evaluate(async (el: HTMLImageElement) => {
    await el.decode();
    const thumbnail = document.createElement('canvas');
    thumbnail.width = 20;
    thumbnail.height = 14;
    const ctx = thumbnail.getContext('2d')!;
    ctx.drawImage(el, 0, 0, 20, 14);
    const pixels = ctx.getImageData(0, 0, 20, 14).data;
    const shades = new Set<string>();
    for (let i = 0; i < pixels.length; i += 4)
      shades.add([pixels[i], pixels[i + 1], pixels[i + 2]].join(','));
    return { src: el.src, colors: shades.size };
  });
  expect(exposed.colors).toBeGreaterThan(16);
  await page.getByRole('button', { name: 'Keep photograph', exact: true }).click();
  await navigate(page, 'Field journal');
  const print = page.locator('img[src^="data:image/jpeg"]').first();
  await expect(print).toHaveAttribute('src', exposed.src);
  await expect(print).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Your first page is waiting.' })).toHaveCount(0);
  const photoEntry = page.locator('.wild-journal details').filter({ hasText: chapter.title });
  await expect(photoEntry.locator('summary')).toContainText('0 / 3 notes · 1 photo');
  await photoEntry.locator('summary').click();
  await photoEntry.getByRole('button', { name: /^Open chapter photograph/ }).click();
  const enlarged = page.getByRole('dialog');
  await expect(enlarged.getByRole('img')).toHaveAttribute('src', exposed.src);
  await enlarged.getByRole('button', { name: 'Close dialog' }).click();
  await capturePreview(page, 'desktop-photo-journal');
  await page.reload();
  await page.getByRole('button', { name: /^Resume expedition/ }).click();
  await expect(page.getByRole('button', { name: 'Pause game' })).toBeVisible();
  await visitSite(page, chapter, 0);
  await visitSite(page, chapter, 1);
  await visitSite(page, chapter, 2);

  await page.getByRole('button', { name: 'Chapter review', exact: true }).click();
  await answer(page, chapter.questions[0]);

  // Reload after committing an answer but before using Next. It must stay locked and scored once.
  await page.reload();
  await page.getByRole('button', { name: /^Resume expedition/ }).click();
  await expect(page.getByRole('heading', { name: chapter.questions[0].prompt })).toBeVisible();
  await expect(page.locator('.wild-answers button:disabled')).toHaveCount(3);
  await expect(
    page.getByRole('status').filter({ hasText: chapter.questions[0].why }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Next question', exact: true }).click();
  await reviewFrom(page, chapter, 1);
  await expect(page.locator('.wild-score b')).toHaveText('3/3');

  await page.getByRole('button', { name: 'Retake review', exact: true }).click();
  await reviewFrom(page, chapter, 0, 1);
  await expect(page.locator('.wild-score b')).toHaveText('2/3');
  const missed = page
    .locator('details')
    .filter({ has: page.locator('summary', { hasText: chapter.questions[1].prompt }) });
  await missed.locator('summary').click();
  await expect(missed).toContainText('Correct answer');
  await expect(missed).toContainText(chapter.questions[1].options[chapter.questions[1].answer]);
  const entry = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!).entries[1],
    SAVE_KEY,
  );
  expect(entry.best).toBe(3);
  expect(entry.last).toEqual(
    chapter.questions.map((q, i) => (i === 1 ? (q.answer + 1) % 3 : q.answer)),
  );
  await page.getByRole('button', { name: 'Continue to next chapter', exact: true }).click();
  await enter3d(page, chapters[1]);
  expect(errors).toEqual([]);
});

test('a mobile player can select and finish the epilogue to complete the whole journal', async ({
  page,
}) => {
  test.setTimeout(220000);
  const epilogue = chapters[18];
  const completed = Object.fromEntries(
    chapters.slice(0, 18).map((chapter) => {
      const answers = chapter.questions.map((q) => q.answer);
      return [
        chapter.number,
        {
          ...blankEntry(),
          page: 'result',
          found: [0, 1, 2],
          filed: [0, 1, 2],
          theory: chapter.challenge.answer,
          cursor: 2,
          answers,
          last: answers,
          best: 3,
        },
      ];
    }),
  );
  await page.addInitScript(
    ({ key, entries }) => {
      localStorage.setItem(key, JSON.stringify({ version: 1, current: 18, sound: false, entries }));
    },
    { key: SAVE_KEY, entries: completed },
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#into-the-wild');
  await expect(page.getByRole('button', { name: /^Resume expedition/ })).toBeVisible();
  await capturePreview(page, 'mobile-hero');
  await fitsScreen(page);
  await navigate(page, 'Chapters');
  await expect(page.getByRole('button', { name: /^Chapter \d{2} ·/ })).toHaveCount(18);
  await fitsScreen(page);
  await selectChapter(page, epilogue);
  await expect(page.getByRole('button', { name: 'Enter scene', exact: true })).toBeEnabled({
    timeout: 45000,
  });
  await capturePreview(page, 'mobile-intro');
  await expect(page.locator('.wt-opening .wt-touch-copy')).toBeVisible();
  await expect(page.locator('.wt-opening .wt-keyboard-copy')).toBeHidden();
  await enter3d(page, epilogue);
  await capturePreview(page, 'mobile-trail');
  await fitsScreen(page);
  for (let i = 0; i < 3; i++) await visitSite(page, epilogue, i);
  await fitsScreen(page);
  await page.getByRole('button', { name: 'Stay in the scene', exact: true }).click();
  await page.getByRole('button', { name: 'Scene map', exact: true }).click();
  await page
    .getByRole('dialog', { name: 'Scene map' })
    .getByRole('button')
    .filter({ hasText: epilogue.clues[0].name })
    .click();
  await page
    .getByRole('dialog', { name: epilogue.clues[0].name, exact: true })
    .getByRole('button', { name: 'Return to scene', exact: true })
    .click();
  await expect(page.getByRole('button', { name: 'Finish scene', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Pause game', exact: true }).click();
  await page.getByRole('button', { name: 'Study the evidence', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Connect the evidence' })).toBeVisible();
  await capturePreview(page, 'mobile-board');
  await page.getByRole('button', { name: epilogue.clues[1].tag, exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Another caption' })).toBeVisible();
  await expect(page.getByText('0 / 3 filed', { exact: true })).toBeVisible();
  await fileEvidence(page, epilogue);
  await startReview(page, epilogue);
  await fitsScreen(page);
  await reviewFrom(page, epilogue);
  await expect(
    page.getByRole('heading', { name: 'Your field journal is complete.' }),
  ).toBeVisible();
  await expect(page.locator('.wild-score b')).toHaveText('3/3');
  await fitsScreen(page);
  await page.getByRole('button', { name: 'View your chapters', exact: true }).click();
  await expect(page.getByText('19 / 19 filed', { exact: true })).toBeVisible();
  await navigate(page, 'Field journal');
  await expect(page.getByRole('heading', { level: 1, name: /field journal/i })).toBeVisible();
  await expect(page.getByText('57 / 57', { exact: true })).toBeVisible();
  const epilogueNotes = page
    .locator('details')
    .filter({ has: page.locator('summary', { hasText: 'Epilogue' }) });
  await epilogueNotes.locator('summary').click();
  await expect(epilogueNotes.getByText(epilogue.clues[0].text, { exact: true })).toBeVisible();
  await fitsScreen(page);
});

// The four activity chapters and the epilogue render above. Walk the rest of the
// atlas through its normal entry point, including the chapter-specific models.
for (const [start, end] of [
  [5, 11],
  [12, 18],
]) {
  test(
    'chapters ' + start + '–' + end + ' each open a 3D scene and a physical field object',
    async ({ page }) => {
      test.setTimeout(360000);
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto('/#into-the-wild');
      await expect(page.getByRole('button', { name: /^Begin expedition/ })).toBeVisible();
      for (const chapter of chapters.slice(start - 1, end)) {
        await test.step('Chapter ' + chapter.number + ' · ' + chapter.title, async () => {
          await navigate(page, 'Chapters');
          await selectChapter(page, chapter);
          await enter3d(page, chapter);
          if (chapter.number === 6 || chapter.number === 14)
            await capturePreview(page, 'chapter-' + chapter.number + '-trail');
          await page.getByRole('button', { name: 'Scene map', exact: true }).click();
          const map = page.getByRole('dialog', { name: 'Scene map', exact: true });
          for (const clue of chapter.clues)
            await expect(map.getByRole('button').filter({ hasText: clue.name })).toBeVisible();
          const i = chapter.number % 3;
          await map.getByRole('button').filter({ hasText: chapter.clues[i].name }).click();
          const artifact = page.getByRole('dialog', { name: chapter.clues[i].name, exact: true });
          await expect(
            artifact.getByRole('button', { name: 'Turn left', exact: true }),
          ).toBeVisible();
          await examine(page, chapter, i);
          const found = await page.evaluate(
            ({ key, n }) => JSON.parse(localStorage.getItem(key)!).entries[n].found,
            { key: SAVE_KEY, n: chapter.number },
          );
          expect(found).toEqual([i]);
        });
      }
      expect(errors).toEqual([]);
    },
  );
}
