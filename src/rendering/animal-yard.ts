import { freightCrate, CRATE_SIZES } from './luggage-crate';
import { bench, carryTray, FISH_PERIOD } from './fish-life';
import { carryingSack } from './freight-sacks';
import {
  point as p,
  transform,
  type PlacedPart,
  type Vec3,
} from './modular/assembly';
import { box, tube } from './platform-primitives';

const timber = 0x875b39;
const steel = 0x49453d;
const sides = [-1, 1];
const levels = [0.24, 0.55, 0.88];
const sack = carryingSack(0, 0, 0, 'grain');
const post = (x: number, y: number) =>
  box(x - 0.055, y - 0.055, 0, 0.11, 0.11, 1.08, timber, 'timber');

function fence(side: number) {
  const x = side * 1.41;
  return [
    ...[0, 2.14, 4.52].map((y) => post(x, y)),
    ...levels.flatMap((z) => [
      box(x - 0.03, 0, z, 0.06, 4.52, 0.11, timber, 'sawmillBoard'),
      box(
        Math.min(x, side * 0.73),
        -0.03,
        z,
        0.68,
        0.06,
        0.11,
        timber,
        'sawmillBoard',
      ),
    ]),
  ];
}
const enclosure = [
  ...sides.flatMap(fence),
  ...levels.map((z) =>
    box(-1.41, 4.49, z, 2.82, 0.06, 0.11, timber, 'sawmillBoard'),
  ),
  ...sides.map((s) =>
    box(1.09 + s * 0.19, 2.6, 0.25, 0.044, 1.6, 0.22, timber, 'timber'),
  ),
  ...sides.map((s) =>
    box(0.9, 3.38 + 0.78 * s, 0, 0.42, 0.055, 0.47, timber, 'timber'),
  ),
  box(0.92, 2.64, 0.23, 0.36, 1.52, 0.06, timber, 'timber'),
  box(0.95, 2.68, 0.29, 0.31, 1.46, 0.105, 0xc3a762),
];
const gate = [
  ...levels.map((z) => box(0, -0.032, z, 0.68, 0.064, 0.1, timber, 'timber')),
  box(0.57, -0.031, 0.16, 0.08, 0.062, 0.88, timber, 'timber'),
  tube(p(0.05, 0, 0.27), p(0.61, 0, 0.91), 0.032, timber, 'timber'),
  ...[0.21, 0.86].map((z) => tube(p(0, 0, z), p(0, 0, z + 0.14), 0.049, steel)),
];
const table = bench(0.84);
function part(
  id: string,
  position: Vec3,
  shapes: PlacedPart['shapes'],
  angle = 0,
): PlacedPart {
  return { id: 'stock:' + id, position, shapes, origin: p(), angle };
}
const supply = freightCrate(-0.3, -0.225, 0, CRATE_SIZES.small);
const stack = [
  ...freightCrate(0, 0, 0, CRATE_SIZES.medium),
  ...freightCrate(0, 0.66, 0, CRATE_SIZES.medium),
  ...freightCrate(0.13, 0.32, 0.62, CRATE_SIZES.small),
];
export function stockYard(end: number, distance: number, large = false) {
  const clearance = large ? 0.79 : 0;
  const u = Math.max(
    0,
    Math.min(1, (2.02 + clearance - Math.abs(distance)) / 0.59),
  );
  const angle = (u * u * (3 - 2 * u) * Math.PI) / 2;
  return [
    part('pen', p(0, end), enclosure),
    part('gate:left', p(-0.73, end), gate, angle),
    part('gate:right', p(0.73, end), gate, Math.PI - angle),
    part('feed-table', p(1.98, end + 1.48), table),
    part('store', p(7.14, end + 1.48), table),
  ];
}
export function feedRun(end: number, t: number, supplies = false) {
  const at = p(6.56, end + 1.48);
  return carryTray(
    Math.min(t, FISH_PERIOD - 0.001),
    p(),
    supplies ? supply : sack,
    false,
  ).map((q) => ({
    ...q,
    id: 'stock:feed:' + q.id,
    position: transform(q.position, at, Math.PI),
    angle: q.angle + Math.PI,
  }));
}

export function horseSupplies(end: number, distance: number, elapsed: number) {
  return [
    ...stockYard(end, distance, true),
    ...feedRun(end, elapsed * 0.5, true),
    part('supplies', p(6.72, end + 2.01), stack),
  ];
}
