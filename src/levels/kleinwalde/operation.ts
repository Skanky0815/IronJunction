import type { StationOperation } from '../regions/definition';
export const regional: StationOperation = {
  service: {
    kind: 'scheduled',
    platforms: {
      through: {},
      terminal: 'platform',
      mixed: { consist: 'c1', number: 1406 },
    },
  },
  partners: ['lindenau'],
};
