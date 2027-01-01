import type { StationOperation } from '../regions/definition';
import type { Shipment } from '../../simulation/level-freight';

export function sawmillDelivery(neighbour: string): Shipment[] {
  return [
    {
      site: 'saw',
      neighbour,
      commodity: 'Stückgut',
      wagons: ['wagen-04', 'wagen-05', 'wagen-06'],
    },
  ];
}

export const regional: StationOperation = {
  service: {
    kind: 'scheduled',
    platforms: {
      through: { west: 'g1', east: 'g0' },
      terminal: 'g1',
      loops: {
        g1: {
          head: ['g1w', 25],
          via: 'g0',
          neck: ['g1e', 50],
          unloading: [],
          headSwitches: [],
          loopSwitches: [],
          returning: [],
        },
      },
    },
  },
  transferStop: true,
  initialFreight: sawmillDelivery('westhafen'),
  partners: ['lindenau', 'westhafen'],
};
