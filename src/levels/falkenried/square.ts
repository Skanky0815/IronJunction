import { ovalPoints } from '../town-geometry';
export const PLAZA_OVAL = { x: 550, y: 304, rx: 12, ry: 5.5 };
export const PIT = { x: PLAZA_OVAL.x - 8, y: PLAZA_OVAL.y, rx: 2.2, ry: 2.2 };
export const TOWN_MEADOW_AREAS: {
  kind: 'meadow';
  outline: import('../../shared/types').Point[];
}[] = [
  { kind: 'meadow', outline: ovalPoints(PIT) },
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
