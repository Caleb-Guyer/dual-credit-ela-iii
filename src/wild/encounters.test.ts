import { describe, expect, it } from 'vitest';
import { chapters } from './data';
import { chapterCut, chapterDirection, encounterFor } from './encounters';

describe('documentary examinations', () => {
  it('gives every chapter a specific objective and ending, and every field site an operable instrument', () => {
    const directions = new Set<string>();
    const cuts = new Set<string>();
    const leads = new Set<string>();
    const marksPerTool = { handle: 2, light: 2, pair: 2, leaf: 3, route: 3 };
    for (const chapter of chapters) {
      directions.add(chapterDirection(chapter.number));
      cuts.add(chapterCut(chapter.number));
      for (const [index] of chapter.clues.entries()) {
        const spec = encounterFor(chapter.number, index);
        expect(spec.marks).toHaveLength(marksPerTool[spec.kind]);
        expect(spec.action.trim()).toBeTruthy();
        expect(spec.source.trim()).toBeTruthy();
        expect(new Set(spec.marks.map(([label]) => label)).size).toEqual(spec.marks.length);
        expect(spec.marks.every(([label, caption]) => label.trim() && caption.trim())).toBe(true);
        leads.add(spec.lead);
      }
    }
    expect(directions.size).toBe(19);
    expect(cuts.size).toBe(19);
    expect(leads.size).toBe(57);
  });
});
