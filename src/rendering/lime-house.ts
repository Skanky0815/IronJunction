import { point as p, type PlacedPart } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { rockOf } from './bulk-surface';

const beam = 0x77583e;
const iron = 0x3e4543;
const sides = [-1, 1];
const lime = rockOf('quicklime');
function roof(side: number) {
  const at = (x: number, k: number) =>
    p(x, 2.52 + side * k * 2.35, 9.42 - k * 0.91);
  return [
    surface(
      [at(-2.55, 0), at(4.65, 0), at(4.65, 1), at(-2.55, 1)],
      0x65594d,
      'sawmillRoof',
    ),
    box(-2.55, at(0, 1).y - 0.055, 8.35, 7.2, 0.11, 0.18, beam, 'timber'),
    ...[-2.16, 0.1, 1.55, 3.06].map((x) =>
      tube(at(x, 0), at(x, 1), 0.076, beam, 'timber'),
    ),
  ];
}
function uprights(x: number) {
  return [
    ...[2.15, 4.35].flatMap((y) => [
      box(x - 0.14, y - 0.14, 0, 0.28, 0.28, 0.33, 0x948b78, 'stone'),
      box(x - 0.09, y - 0.09, 0.33, 0.18, 0.18, 8.3, beam, 'timber'),
      tube(p(x, y, 7.53), p(x, y - 1.08, 8.32), 0.077, beam, 'timber'),
    ]),
    box(x - 0.09, 0.2, 8.26, 0.18, 4.5, 0.18, beam, 'timber'),
    box(x - 0.084, 2.45, 8.44, 0.168, 0.14, 0.96, beam, 'timber'),
    tube(p(x, 4.32, 8.36), p(x, 4.32, 8.74), 0.088, beam),
  ];
}
const frame = [
  ...sides.flatMap(roof),
  box(1.34, 2.52, 7.63, 1.43, 1.19, 0.61, iron, 'iron'),
  box(1.28, 2.46, 8.2, 1.55, 1.31, 0.088, 0x64594e, 'iron'),
  ...[-2.16, 3.06].flatMap(uprights),
  box(-2.55, 2.44, 9.37, 7.2, 0.16, 0.12, iron, 'iron'),
  box(1.33, 2.45, 0, 1.4, 1.4, 0.29, 0x967964, 'hutBrick'),
  ...sides.map((s) =>
    box(1.9, 3.12 + 0.46 * s - 0.064, 0.29, 0.24, 0.128, 7.89, iron, 'iron'),
  ),
  ...[0.79, 7.74].map((z) =>
    tube(p(2.02, 2.65, z), p(2.02, 3.59, z), 0.34, iron),
  ),
  ...sides.map((s) =>
    box(1.99 + s * 0.34, 2.78, 0.79, 0.06, 0.68, 6.95, 0x4d4238, 'timber'),
  ),
  tube(p(1.69, 3.12, 8), p(0.55, 3.12, 7.51), 0.21, iron, 'iron'),
  box(2.54, 2.4, 0, 1.73, 1.43, 0.9, beam, 'sawmillBoard'),
  box(2.6, 2.47, 0.9, 1.59, 1.29, 0.04, lime.color, lime.material),
];
const scoop = [
  box(-0.15, -0.325, -0.15, 0.3, 0.65, 0.3, iron, 'iron'),
  box(-0.128, -0.305, 0.15, 0.256, 0.61, 0.03, lime.color, lime.material),
];
export function limeHouse(t: number, working: boolean): PlacedPart[] {
  const parts: PlacedPart[] = [
    { id: 'lime-house', position: p(), origin: p(), angle: 0, shapes: frame },
  ];
  for (let i = 0; i < 8; i++) {
    const u = (i / 8 + (working ? t * 0.14 : 0)) % 1;
    parts.push({
      id: 'lime-bucket:' + i,
      position: p(2.52, 3.12, 0.76 + u * 7.04),
      origin: p(),
      angle: 0,
      shapes: scoop,
    });
  }
  return parts;
}
