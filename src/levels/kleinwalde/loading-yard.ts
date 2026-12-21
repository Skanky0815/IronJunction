import { countryLane } from '../country-lanes';
import type { Decoration, Farmland, VillageSite } from '../scenery';

export const yardDrives: Farmland['drives'] = [
  [[268, 22, 285, 23, 285, 32, 268, 33], 0.014],
  [[277, 19, 285, 19, 285, 25, 277, 25], 0.013],
  [[350, 21, 369, 21, 373, 25, 350, 28], 0.013],
  [[285, 32, 352, 29, 359, 32, 284, 35], 0.014],
  [[352, 25, 368, 24, 366, 32, 352, 32], 0.016],
  ...countryLane(3.6, [284, 29], [284, 36], [280, 40]),
  ...countryLane(3.4, [317, 31], [317, 43]),
  ...countryLane(4, [364, 28], [365, 37], [372, 45]),
  ...countryLane(2.4, [328, 29], [328, 43]),
];

export const yardPaving: [number, number, number, number][] = [
  [267, 22, 14, 13],
  [287, 31.7, 27, 7.3],
  [304, 39, 10, 0.75],
  [320, 31, 7, 5],
  [332, 30.5, 23, 10],
  [355, 30.5, 7, 5.5],
];

function fence(x: number, y: number, count: number, angle = 0): VillageSite[] {
  return Array.from({ length: count }, (_, i) => [
    'fence',
    x + (2 * i + 1) * Math.cos(angle),
    y + (2 * i + 1) * Math.sin(angle),
    angle,
  ]);
}

export const yardBuildings: VillageSite[] = [
  ['barn', 272, 28.5, -Math.PI / 2],
  ['shed', 289, 37, Math.PI],
  ['pump', 280, 32, Math.PI],
  ['shed', 312, 38, Math.PI],
  ['shed', 309.5, 38, Math.PI],
  ['bench', 305, 36.8, Math.PI],
  ['cottage', 349, 36.5, Math.PI],
  ['milk', 353.8, 32, Math.PI],
  ['shed', 360, 34, Math.PI],
];
export const yardFences: VillageSite[] = [
  ...fence(286, 39.4, 8),
  ...fence(304, 40, 5),
  ...fence(319, 40, 3),
  ...fence(331, 41, 12),
  ...fence(355, 41, 3, -Math.PI / 2),
  ...fence(368, 33, 5),
];

const cargo = (
  variant: 'boards' | 'dray' | 'casks',
  x: number,
  y: number,
  angle = 0,
): Decoration & { kind: 'model' } => ({
  kind: 'model',
  variant,
  p: { x, y },
  z: 0.038,
  angle,
});

export const yardProps = [
  cargo('casks', 277, 23.5),
  cargo('boards', 294, 36.9),
  cargo('boards', 294.5, 34.4),
  cargo('boards', 299.2, 35.6, Math.PI / 2),
  cargo('casks', 305.4, 38.4),
  cargo('dray', 322, 33.2, -0.13),
  cargo('dray', 338, 33.1, Math.PI + 0.12),
  cargo('dray', 336, 37.5, -0.08),
  cargo('casks', 342, 38.3, 0.12),
  cargo('casks', 357, 33.7, Math.PI / 2),
];

export const yardLamps = [
  [278, 21.7],
  [286, 33.5],
  [302, 31.3],
  [315, 32],
  [330, 32],
  [355.6, 31.3],
  [368, 30.5],
  [391, 28],
].map(([x, y]) => ({ x, y }));
