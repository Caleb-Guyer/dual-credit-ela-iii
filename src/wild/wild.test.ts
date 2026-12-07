import { describe, expect, it } from 'vitest';
import { chapters } from './data';
import { blankEntry, completedCount, readWildSave } from './save';

const chapterTitles = [
  'The Alaska Interior',
  'The Stampede Trail',
  'Carthage',
  'Detrital Wash',
  'Bullhead City',
  'Anza-Borrego',
  'Carthage',
  'Alaska',
  'Davis Gulch',
  'Fairbanks',
  'Chesapeake Beach',
  'Annandale',
  'Virginia Beach',
  'The Stikine Ice Cap',
  'The Stikine Ice Cap',
  'The Alaska Interior',
  'The Stampede Trail',
  'The Stampede Trail',
  'Epilogue',
];

describe('Into the Wild chapter collection', () => {
  it('presents all eighteen chapters and the epilogue in the order of the book', () => {
    expect(chapters.map((chapter) => chapter.number)).toEqual(chapterTitles.map((_, i) => i + 1));
    expect(chapters.map((chapter) => chapter.title)).toEqual(chapterTitles);
  });

  it('provides three matchable field notes and three distinct review questions in every section', () => {
    const reviewPrompts = chapters.flatMap((chapter) => chapter.questions.map((q) => q.prompt));
    expect(reviewPrompts).toHaveLength(57);
    expect(new Set(reviewPrompts).size).toBe(57);
    for (const chapter of chapters) {
      expect(chapter.clues).toHaveLength(3);
      expect(chapter.questions).toHaveLength(3);
      expect(new Set(chapter.clues.map((clue) => clue.tag.trim())).size).toBe(3);
      expect(new Set(chapter.clues.map((clue) => clue.name.trim())).size).toBe(3);
      for (const clue of chapter.clues) {
        for (const field of [clue.name, clue.tag, clue.text]) expect(field.trim()).toBeTruthy();
      }
      for (const question of [chapter.challenge, ...chapter.questions]) {
        expect(question.prompt.trim()).toBeTruthy();
        expect(question.why.trim()).toBeTruthy();
        expect(question.options).toHaveLength(3);
        expect(new Set(question.options.map((choice) => choice.trim())).size).toBe(3);
        expect(question.options.every((choice) => choice.trim())).toBe(true);
        expect([0, 1, 2]).toContain(question.answer);
      }
    }
  });
});

describe('expedition save recovery', () => {
  it('starts fresh with missing, unreadable, or incompatible progress', () => {
    const empty = { current: 1, sound: true, entries: {} };
    for (const value of [null, '', '{', 'null', '42', '{"version":2,"current":17}']) {
      expect(readWildSave(value)).toEqual(empty);
    }
  });

  it('restores the last playable stage when an entry is missing prerequisites', () => {
    const save = readWildSave(
      JSON.stringify({
        version: 1,
        current: -3,
        sound: 'yes',
        entries: {
          1: { page: 'review', found: [2, 2, 7], filed: [0, 1, 2], theory: 9, cursor: 2 },
          2: { page: 'result', found: [0, 1, 2], filed: [0], best: 10 },
          3: { page: 'review', found: [0, 1, 2], filed: [0, 1, 2], theory: -1 },
          4: {
            page: 'result',
            found: [0, 1, 2],
            filed: [0, 1, 2],
            theory: 2,
            answers: [0],
            cursor: 2,
          },
          20: { page: 'result', best: 3 },
        },
      }),
    );
    expect(save.current).toBe(1);
    expect(save.sound).toBe(false);
    expect(save.entries[1]).toMatchObject({
      page: 'trail',
      found: [2],
      filed: [2],
      theory: null,
      cursor: 0,
    });
    expect(save.entries[2]).toMatchObject({ page: 'board', best: null });
    expect(save.entries[3].page).toBe('theory');
    expect(save.entries[4]).toMatchObject({ page: 'review', answers: [0], cursor: 1 });
    expect(save.entries[20]).toBeUndefined();
    expect(completedCount(save)).toBe(0);
  });

  it('counts a zero-score completion and keeps completed chapters counted during retakes', () => {
    const filed = {
      ...blankEntry(),
      page: 'result',
      found: [0, 1, 2],
      filed: [0, 1, 2],
      theory: 0,
      answers: [0, 1, 2],
      last: [0, 1, 2],
      cursor: 2,
      best: 0,
    };
    const retaking = { ...filed, page: 'review', answers: [2], cursor: 1, best: 3 };
    const save = readWildSave(
      JSON.stringify({
        version: 1,
        current: 19,
        sound: true,
        entries: { 1: filed, 2: blankEntry(), 19: retaking },
      }),
    );
    expect(save.current).toBe(19);
    expect(save.sound).toBe(true);
    expect(save.entries[1]).toEqual(filed);
    expect(save.entries[19]).toEqual(retaking);
    expect(completedCount(save)).toBe(2);
  });
  it('resumes a story review without requiring the optional study desk', () => {
    const entry = {
      ...blankEntry(),
      found: [0, 1, 2],
      storyCut: true,
      page: 'review',
      answers: [1],
      cursor: 1,
    };
    const load = (patch: Partial<typeof entry>) =>
      readWildSave(JSON.stringify({ version: 1, entries: { 1: { ...entry, ...patch } } }))
        .entries[1];
    expect(load({})).toMatchObject({
      page: 'review',
      cursor: 1,
      answers: [1],
      filed: [],
      theory: null,
    });
    expect(load({ found: [0, 1] }).page).toBe('trail');
  });
});
