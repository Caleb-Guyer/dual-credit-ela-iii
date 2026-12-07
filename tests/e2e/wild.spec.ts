import { mkdir } from 'node:fs/promises';
import { expect, test, type Locator, type Page } from '@playwright/test';
import chapterData from '../../src/wild/chapters.json' with { type: 'json' };
import { SAVE_KEY, blankEntry } from '../../src/wild/save';
import type { Chapter, Question } from '../../src/wild/types';

const chapters = chapterData as Chapter[];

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

async function closeFieldNote(page: Page, chapter: Chapter, index: number) {
  const clue = chapter.clues[index];
  const note = page.getByRole('dialog', { name: clue.name, exact: true });
  await expect(note.getByText(clue.text, { exact: true })).toBeVisible();
  await note
    .getByRole('button', { name: index === 2 ? 'Open evidence board' : 'Return to trail' })
    .click();
}

async function visitSite(page: Page, chapter: Chapter, index: number) {
  await page
    .locator('.wild-sites')
    .getByRole('button', { name: chapter.clues[index].name, exact: true })
    .click();
  await closeFieldNote(page, chapter, index);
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
  const activities = [
    { tool: 'Sketch finder', solve: recordSketches },
    { tool: 'Editing table', solve: arrangeTimeline },
    { tool: 'Archive desk', solve: sortArchive },
    { tool: 'Route plotter', solve: traceRoute },
  ];
  await page.goto('/#into-the-wild');
  for (const [i, activity] of activities.entries()) {
    const chapter = chapters[i];
    await test.step(chapter.title + ' · ' + activity.tool, async () => {
      await page.getByRole('button', { name: 'Chapters', exact: true }).click();
      const name = 'Chapter ' + String(chapter.number).padStart(2, '0') + ' · ' + chapter.title;
      await page.getByRole('button', { name, exact: true }).click();
      await page.getByRole('button', { name: 'Play activity', exact: true }).click();
      const desk = page.getByRole('dialog', { name: 'Field activity', exact: true });
      await expect(desk.getByText(activity.tool, { exact: true })).toBeVisible();
      await activity.solve(desk);
      await expect(desk.getByRole('status')).toHaveText('Fieldwork complete');
      await desk.getByRole('button', { name: 'Return to trail', exact: true }).click();
      await page.getByRole('button', { name: 'Replay activity', exact: true }).click();
      await expect(desk.getByRole('status')).not.toContainText('Fieldwork complete');
      await desk.getByRole('button', { name: 'Close dialog' }).click();
      await expect(page.getByRole('heading', { level: 1, name: chapter.title })).toBeVisible();
    });
  }
  await page.reload();
  await page.getByRole('button', { name: 'Resume expedition' }).click();
  await expect(page.getByRole('button', { name: 'Replay activity' })).toBeVisible();
});

test('the course hub launches a playable trail; notes and review survive a reload and a retake', async ({
  page,
}) => {
  const chapter = chapters[0];
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#course');
  await page.getByRole('link', { name: 'Play Into the Wild', exact: true }).click();
  await expect(page).toHaveURL(/#into-the-wild$/);
  await expect(page.getByRole('button', { name: 'Begin expedition', exact: true })).toBeVisible();
  await capturePreview(page, 'desktop-hero');
  await page.getByRole('button', { name: 'Begin expedition', exact: true }).click();
  await expect(page.getByRole('heading', { name: chapter.title, level: 1 })).toBeVisible();

  const trail = page.locator('canvas[tabindex="0"]');
  await expect(trail).toBeVisible();
  await capturePreview(page, 'desktop-trail');
  await trail.focus();
  await expect(page.locator('.wild-inspect')).toBeDisabled();
  await page.keyboard.down('ArrowRight');
  try {
    await page.waitForFunction(
      (name) => document.querySelector('.wild-inspect')?.textContent?.trim() === name,
      chapter.clues[0].name,
      { polling: 'raf', timeout: 20000 },
    );
  } finally {
    await page.keyboard.up('ArrowRight');
  }
  await page.keyboard.press('e');
  await closeFieldNote(page, chapter, 0);
  await expect(page.getByText('1 / 3 visited', { exact: true })).toBeVisible();
  await visitSite(page, chapter, 1);
  await visitSite(page, chapter, 2);

  await expect(page.getByRole('heading', { name: 'Connect the evidence' })).toBeVisible();
  await capturePreview(page, 'desktop-board');
  await page.getByRole('button', { name: chapter.clues[1].tag, exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Another caption' })).toBeVisible();
  await expect(page.getByText('0 / 3 filed', { exact: true })).toBeVisible();
  await fileEvidence(page, chapter);
  await startReview(page, chapter);
  await answer(page, chapter.questions[0]);

  // Reload after committing an answer but before using Next. It must stay locked and scored once.
  await page.reload();
  await page.getByRole('button', { name: 'Resume expedition', exact: true }).click();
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
  await expect(page.getByRole('heading', { name: chapters[1].title, level: 1 })).toBeVisible();
  expect(errors).toEqual([]);
});

test('a mobile player can select and finish the epilogue to complete the whole journal', async ({
  page,
}) => {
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
  await expect(page.getByRole('button', { name: 'Resume expedition', exact: true })).toBeVisible();
  await capturePreview(page, 'mobile-hero');
  await fitsScreen(page);
  await page.getByRole('button', { name: 'Toggle expedition navigation', exact: true }).click();
  await page.getByRole('button', { name: 'Chapters', exact: true }).click();
  await expect(page.getByRole('button', { name: /^Chapter \d{2} ·/ })).toHaveCount(18);
  await fitsScreen(page);
  await page.getByRole('button', { name: /^Epilogue ·/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: epilogue.title })).toBeVisible();
  await fitsScreen(page);
  for (let i = 0; i < 3; i++) await visitSite(page, epilogue, i);
  await fitsScreen(page);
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
  await page.getByRole('button', { name: 'Toggle expedition navigation', exact: true }).click();
  await page.getByRole('button', { name: 'Field journal', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: /field journal/i })).toBeVisible();
  await expect(page.getByText('57 / 57', { exact: true })).toBeVisible();
  const epilogueNotes = page
    .locator('details')
    .filter({ has: page.locator('summary', { hasText: 'Epilogue' }) });
  await epilogueNotes.locator('summary').click();
  await expect(epilogueNotes.getByText(epilogue.clues[0].text, { exact: true })).toBeVisible();
  await fitsScreen(page);
});
