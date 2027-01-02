import { startRegion } from '../../simulation/region-start';
import type { TestLevel } from '../kit';

export function levels(): TestLevel[] {
  return [
    ['westhafen-lokleitung', 'Lokleitung mit Nebengebäude und Wasserturm'],
    ['westhafen-lokschuppen', 'Ringlokschuppen mit den Ständen 1 bis 5'],
    ['e2e-westhafen-dreiwegeweiche', 'Dreiwegeweiche am Bw'],
  ].map(([id, kind]) => ({
    id,
    title: { name: 'Westhafen', kind },
    build: () => {
      const state = startRegion('westhafen', false);
      if (id === 'westhafen-lokleitung' || id === 'westhafen-lokschuppen')
        state.time = 12 * 3600;
      return state;
    },
  }));
}
