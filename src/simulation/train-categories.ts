import type { TrainCategory } from '../shared/types';

export type { TrainCategory };

export type TrainCategoryInfo = {
  name: string;
  rank: number;
  first: number;
  last: number;
};

export const trainCategories: Record<TrainCategory, TrainCategoryInfo> = {
  S: { name: 'Schnellzug ohne Halt', rank: 1, first: 1, last: 5000 },
  D: { name: 'Schnellzug', rank: 1, first: 1, last: 5000 },
  E: { name: 'Eilzug', rank: 1, first: 1, last: 5000 },
  P: { name: 'Personenzug', rank: 2, first: 1, last: 5000 },
  Msdz: { name: 'Militärsonderzug', rank: 2, first: 30001, last: 39999 },
  Eg: { name: 'Eilgüterzug', rank: 3, first: 6000, last: 6300 },
  Dg: { name: 'Durchgangsgüterzug', rank: 4, first: 6501, last: 8000 },
  Ng: { name: 'Nahgüterzug', rank: 5, first: 8001, last: 20000 },
  Üb: { name: 'Übergabezug', rank: 5, first: 40001, last: 50000 },
  Lz: { name: 'Lokleerfahrt', rank: 6, first: 20001, last: 30000 },
};

export function isTrainCategory(value: unknown): value is TrainCategory {
  return typeof value === 'string' && Object.hasOwn(trainCategories, value);
}
