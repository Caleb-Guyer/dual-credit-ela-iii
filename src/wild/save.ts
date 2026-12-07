export const SAVE_KEY = 'ela-iii-into-the-wild-v1';
export type Page = 'trail' | 'board' | 'theory' | 'review' | 'result';
export type Entry = {
  page: Page;
  found: number[];
  filed: number[];
  theory: number | null;
  answers: number[];
  cursor: number;
  best: number | null;
  last: number[];
  activity: boolean;
  storyCut: boolean;
};
export type WildSave = { current: number; sound: boolean; entries: Record<number, Entry> };
export const blankEntry = (): Entry => ({
  page: 'trail',
  found: [],
  filed: [],
  theory: null,
  answers: [],
  cursor: 0,
  best: null,
  last: [],
  activity: false,
  storyCut: false,
});
const isChoice = (n: unknown): n is number =>
  typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < 3;
const choices = (a: unknown) => (Array.isArray(a) ? a.slice(0, 3).filter(isChoice) : []);
export function readWildSave(raw?: string | null): WildSave {
  const save: WildSave = { current: 1, sound: true, entries: {} };
  try {
    const value = JSON.parse((raw === undefined ? localStorage.getItem(SAVE_KEY) : raw) ?? 'null');
    if (!value || value.version !== 1) return save;
    save.sound = value.sound === true;
    if (Number.isInteger(value.current) && value.current >= 1 && value.current <= 19)
      save.current = value.current;
    for (let id = 1; id <= 19; id++) {
      const v = value.entries?.[id];
      if (!v || typeof v !== 'object') continue;
      const e = blankEntry();
      e.activity = v.activity === true;
      e.storyCut = v.storyCut === true && choices(v.found).length === 3;
      e.found = [...new Set(choices(v.found))];
      e.filed = [...new Set(choices(v.filed))].filter((i) => e.found.includes(i));
      e.theory = isChoice(v.theory) ? v.theory : null;
      e.answers = choices(v.answers);
      e.last = choices(v.last);
      e.best = Number.isInteger(v.best) && v.best >= 0 && v.best <= 3 ? v.best : null;
      e.cursor = Math.min(e.answers.length, isChoice(v.cursor) ? v.cursor : 0);
      if (e.found.length === 3 && ['board', 'theory', 'review', 'result'].includes(v.page)) {
        e.page = 'board';
        if (e.filed.length === 3 && v.page !== 'board') {
          e.page = 'theory';
          if (e.theory !== null && (v.page === 'result' || v.page === 'review')) {
            e.page =
              v.page === 'result' && e.best !== null && e.answers.length === 3
                ? 'result'
                : 'review';
          }
        }
        if (e.storyCut && (v.page === 'review' || v.page === 'result')) {
          e.page =
            v.page === 'result' && e.best !== null && e.answers.length === 3 ? 'result' : 'review';
        }
      }
      save.entries[id] = e;
    }
  } catch {
    /* Play in memory when storage is unavailable. */
  }
  return save;
}
export const completedCount = (save: WildSave) =>
  Object.values(save.entries).filter((e) => e.best !== null).length;
