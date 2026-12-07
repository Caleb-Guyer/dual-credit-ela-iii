export type CameraPosition = { x: number; z: number; yaw: number };
export type Print = { image: string; caption: string };
const cache = new Map<string, string>();
function read(key: string) {
  try {
    return cache.get(key) ?? localStorage.getItem(key);
  } catch {
    return cache.get(key) ?? null;
  }
}
function store(key: string, value: string) {
  cache.set(key, value);
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
const prefix = 'ela-iii-wild-film-';
export function readPosition(ch: number): CameraPosition | undefined {
  try {
    const p = JSON.parse(read(prefix + 'position-' + ch) ?? 'null');
    if (
      p &&
      [p.x, p.z, p.yaw].every(Number.isFinite) &&
      Math.abs(p.x) < 1000 &&
      Math.abs(p.z) < 1000
    )
      return p;
  } catch {
    /* A missing camera position starts at the entrance. */
  }
}
export const writePosition = (ch: number, p: CameraPosition) =>
  store(prefix + 'position-' + ch, JSON.stringify(p));
export function readPrint(ch: number): Print | null {
  try {
    const p = JSON.parse(read(prefix + 'print-' + ch) ?? 'null');
    if (
      p &&
      typeof p.image === 'string' &&
      p.image.startsWith('data:image/jpeg;base64,') &&
      typeof p.caption === 'string'
    )
      return p;
  } catch {
    /* The rest of the notebook is independent of this exposure. */
  }
  return null;
}
export const savePrint = (ch: number, print: Print) =>
  store(prefix + 'print-' + ch, JSON.stringify(print));
