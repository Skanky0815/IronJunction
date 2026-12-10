import type { GameState } from '../shared/types';

export const FOREIGN_FREIGHT_MODELS = [
  'Preußische G 8.1',
  'Preußische G 3',
] as const;

export function foreignFreightModel(s: GameState) {
  const visit = (s.freight?.visit ?? 0) + 1;
  const roll =
    (Math.imul(s.seed ^ visit, 0x9e3779b1) >>> 16) %
    FOREIGN_FREIGHT_MODELS.length;
  return FOREIGN_FREIGHT_MODELS[roll];
}
