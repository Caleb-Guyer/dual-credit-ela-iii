import type { Scene, Clue } from './types';
export interface Trail {
  move(direction: number): void;
  interact(): void;
  seek(index: number): void;
  markFound(index: number): void;
  setPaused(value: boolean): void;
  destroy(): void;
}
export function mountWorld(options: {
  canvas: HTMLCanvasElement;
  scene: Scene;
  clues: Clue[];
  found: number[];
  deferCollection?: boolean;
  reducedMotion: boolean;
  onDiscover: (index: number) => void;
  onProximity?: (index: number | null) => void;
}): Trail;
export function renderLandscape(canvas: HTMLCanvasElement, scene: Scene): void;
