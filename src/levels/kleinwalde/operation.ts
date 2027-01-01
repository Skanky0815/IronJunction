import type { StationOperation } from '../regions/definition';
export const regional: StationOperation = {
  service: {
    kind: 'manual',
    consist: 'c1',
    departureHint:
      'Die Zuglok muss mit den Reisezugwagen auf Gleis 1 Richtung Lindenau stehen.',
  },
  partners: ['lindenau'],
};
