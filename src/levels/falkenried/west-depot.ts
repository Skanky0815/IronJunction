import { countryLane } from '../country-lanes';
import type { Decoration, Settlement, VillageSite } from '../scenery';

const garden: VillageSite[] = [
  ['garden', 385, 370.5, 0],
  ['fence', 383.2, 370.5, 0],
  ['fence', 385, 370.5, 0],
  ['fence', 386.8, 370.5, 0],
  ['pump', 388.7, 379.7, 0],
  ['bench', 390, 373, Math.PI / 2],
  ['shed', 401, 364, 0],
  ['fence', 403, 364, Math.PI / 2],
  ['fence', 403, 366, Math.PI / 2],
];

const stores: VillageSite[] = [
  ['barn', 86, 417, Math.PI],
  ['shed', 99, 415, Math.PI],
  ['bench', 77, 414, Math.PI],
  ...Array.from({ length: 11 }, (_, i): VillageSite => [
    'fence',
    78 + i * 2,
    422,
    0,
  ]),
  ...Array.from({ length: 4 }, (_, i): VillageSite => [
    'fence',
    105,
    421 - i * 2,
    Math.PI / 2,
  ]),
];

export const westDrives = [
  ...countryLane(
    1.7,
    [391.6, 366.8],
    [395, 366.7],
    [397, 366.5],
    [401, 366.5],
    [401, 364.8],
  ),
  ...countryLane(1.4, [397, 366.5], [397, 365]),
  ...countryLane(1.3, [395, 366.7], [394.8, 363.2]),
  ...countryLane(
    1.45,
    [392, 366.8],
    [391.6, 372],
    [391.7, 379],
    [390, 381.8],
    [385, 381.8],
    [385, 380.4],
  ),
  ...countryLane(2.2, [391.7, 379], [402, 384], [416, 388.5], [431.5, 389]),
  ...countryLane(
    3.2,
    [23, 417],
    [44, 414],
    [59, 411],
    [69, 410.6],
    [105, 410.6],
    [122, 410],
    [132, 405],
    [138, 400.4],
  ),
  ...countryLane(2, [69, 410.6], [69, 401]),
  ...countryLane(2.3, [99, 410.6], [99, 414.3]),
];

export const westSites: Decoration[] = [
  { kind: 'paving', p: { x: 75, y: 408 }, width: 29, depth: 12.9, z: 0.038 },
  ...[...garden, ...stores].map(([variant, x, y, angle]): Decoration => ({
    kind: 'house',
    variant,
    p: { x, y },
    z: 0.04,
    angle,
    paths: false,
  })),
  { kind: 'model', variant: 'dray', p: { x: 94, y: 413 }, angle: 0.2, z: 0.04 },
  { kind: 'model', variant: 'boards', p: { x: 95, y: 418 }, angle: 0, z: 0.04 },
  { kind: 'model', variant: 'casks', p: { x: 77, y: 417 }, angle: 0, z: 0.04 },
  {
    kind: 'model',
    variant: 'casks',
    p: { x: 399, y: 363 },
    angle: Math.PI,
    z: 0.012,
  },
  {
    kind: 'lamps',
    points: [
      { x: 74, y: 412.8 },
      { x: 104, y: 413 },
      { x: 403, y: 382 },
      { x: 393, y: 369 },
    ],
  },
];

const trees = [
  [49, 418],
  [64, 416],
  [71, 416],
  [74, 416],
  [103, 424],
  [111, 415],
  [119, 416],
  [146, 407],
  [154, 410],
  [174, 402],
  [202, 399],
  [210, 401],
  [244, 394],
  [263, 391],
  [281, 392],
  [309, 385],
  [316, 386],
  [351, 381],
  [372, 379],
  [379, 374],
  [381, 384],
  [395, 386],
  [408, 382],
  [418, 383],
  [422, 394],
];
export const westTrees: Settlement['trees'] = [
  ...trees.map(([x, y], i): Settlement['trees'][number] => ({
    x,
    y,
    kind: i % 4 === 0 ? 'oak' : i % 3 ? 'birch' : 'maple',
    scale: 0.58 + (i % 4) * 0.06,
    pose: i % 3,
  })),
  ...trees.flatMap(([x, y], i) =>
    [0, 1, 2].map((j): Settlement['trees'][number] => ({
      x: x + 1.6 * j,
      y: y + Math.sin(i + j) * 1.2,
      kind: j ? 'hazel' : 'bramble',
      scale: 0.6 + j * 0.08,
      pose: i % 3,
    })),
  ),
];
