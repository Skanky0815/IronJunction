import type { Station } from '../shared/types';

export function buildStations(): Station[] {
  return [
    {
      id: 'falkenried',
      name: 'Falkenried',
      trackIds: ['g0', 'g1', 'g2', 'g3', 'g4'],
      freightTrackIds: ['g2', 'g3', 'g4'],
    },
  ];
}
