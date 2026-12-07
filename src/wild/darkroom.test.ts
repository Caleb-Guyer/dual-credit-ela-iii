import { afterEach, expect, it, vi } from 'vitest';
import { readPrint, savePrint } from './darkroom';

afterEach(() => vi.unstubAllGlobals());

it('reads another tab’s replacement photo and keeps a new unsaved exposure usable after a storage failure', () => {
  const values = new Map<string, string>();
  let canWrite = true,
    canRead = true;
  vi.stubGlobal('localStorage', {
    getItem(key: string) {
      if (!canRead) throw new Error('Storage unavailable');
      return values.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      if (!canWrite) throw new Error('Storage full');
      values.set(key, value);
    },
  });
  const key = 'ela-iii-wild-film-print-7';
  const photo = (caption: string) => ({ image: 'data:image/jpeg;base64,Zm9v', caption });
  expect(savePrint(7, photo('First exposure'))).toBe(true);
  values.set(key, JSON.stringify(photo('Replaced from another tab')));
  expect(readPrint(7)?.caption).toBe('Replaced from another tab');
  canRead = false;
  expect(readPrint(7)?.caption).toBe('Replaced from another tab');
  canRead = true;
  canWrite = false;
  expect(savePrint(7, photo('Session exposure'))).toBe(false);
  expect(readPrint(7)?.caption).toBe('Session exposure');
  canWrite = true;
  expect(savePrint(7, photo('Saved again'))).toBe(true);
  values.delete(key);
  expect(readPrint(7)).toBeNull();
});
