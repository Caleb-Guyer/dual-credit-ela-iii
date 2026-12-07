export type Scene = 'road' | 'desert' | 'town' | 'river' | 'mountain' | 'bus' | 'coast' | 'home';
export type Question = { prompt: string; options: string[]; answer: number; why: string };
export type Clue = { name: string; icon: string; text: string; tag: string };
export type Chapter = {
  number: number;
  title: string;
  place: string;
  time: string;
  scene: Scene;
  intro: string;
  clues: Clue[];
  challenge: Question;
  questions: Question[];
};
export const chapterLabel = (n: number) =>
  n === 19 ? 'Epilogue' : 'Chapter ' + String(n).padStart(2, '0');
