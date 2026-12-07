import { plazaTreePit } from './town-house-oval-layout';
import type { TerrainLayout } from './terrain/terrain-weights';

export const TOWN_MEADOW_AREAS: TerrainLayout['areas'] = [
  { kind: 'meadow', outline: plazaTreePit() },
  {
    kind: 'meadow',
    outline: [
      { x: 580.5, y: 294.5 },
      { x: 806, y: 294.5 },
      { x: 806, y: 300 },
      { x: 580.5, y: 300 },
    ],
  },
  {
    kind: 'meadow',
    outline: [
      { x: 520.7, y: 318 },
      { x: 586, y: 318 },
      { x: 586, y: 337 },
      { x: 520.7, y: 337 },
    ],
  },
];
