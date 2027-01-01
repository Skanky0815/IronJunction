import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { roundedDeck } from './rounded-deck';
import { LOCO_PAINT as c } from './loco-paint';
import { part, sides, T161 } from './t161-gear';
import { tiltT11Part } from './t11-hinge';
import { t11Opening } from './t11-motion';

export type HatchMotion = { water: number; coal: number; sand?: number };
export const closedHatches = { water: 0, coal: 0 };
export function t161Hatches(motion: HatchMotion) {
  return [
    ...T161.sand.map(({ x, z }) => sandLid(x, z, motion.sand ?? 0)),
    coalLid(motion.coal),
    ...sides.map((s) => waterLid(s, motion.water)),
  ];
}
function sandLid(x: number, z: number, opening: number) {
  const lid = part('sand-lid:' + x, [
    tube(p(0, 0.25, 0), p(0, 0.25, 0.06), 0.25, c.green),
  ]);
  return tiltT11Part(
    { ...lid, origin: p(x, -0.25, z - 0.06) },
    'x',
    t11Opening(opening) * 1.45,
  );
}
function coalLid(opening: number) {
  const lid = part('hatch:coal', [
    box(-0.69, -0.89, -0.073, 0.73, 1.78, 0.045, c.black),
    ...[-0.76, 0, 0.76].map((y) =>
      box(-0.61, y - 0.018, -0.028, 0.65, 0.036, 0.035, c.motion),
    ),
  ]);
  return tiltT11Part(
    { ...lid, origin: T161.coalHinge },
    'y',
    t11Opening(opening) * 1.35,
  );
}
function waterLid(s: number, opening: number) {
  const lid = part('hatch:water:' + s, [
    ...roundedDeck(-0.035, 0.005, c.green, 0.47, 0.216).map((face) => ({
      ...face,
      points: face.points.map((q) => p(q.x, q.y + s * 0.216, q.z)),
    })),
    box(-0.032, s * 0.336 - 0.14, 0.005, 0.064, 0.28, 0.034, c.green),
    box(-0.032, s * 0.461 - 0.018, -0.07, 0.064, 0.036, 0.08, c.green),
  ]);
  return tiltT11Part(
    { ...lid, origin: T161.waterHinge(s) },
    'x',
    s * t11Opening(opening) * 1.5,
  );
}
