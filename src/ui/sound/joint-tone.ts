import { vehicleParts } from '../../shared/vehicle-parts';
import type { Vehicle } from '../../shared/types';
import { JOINT_TAKES } from './recorded-running';

type Car = Pick<
  Vehicle,
  'id' | 'model' | 'length' | 'facing' | 'kind' | 'load' | 'capacity'
>;

function color(v: Car, axle: number) {
  if (v.kind === 'locomotive') {
    const tender = vehicleParts(v.model, v.length).find(
      (part) => part.id === 'tender',
    );
    if (tender && axle * v.facing < tender.center + tender.length / 2)
      return { rate: 0.91, level: 0.56, treble: -1 };
    return { rate: 0.79, level: 0.68, treble: -3 };
  }
  if (v.kind === 'coach') return { rate: 1, level: 0.39, treble: -2 };
  const fill = Math.min(1, Math.max(0, v.load / Math.max(1, v.capacity)));
  return {
    rate: 1.13 - 0.26 * fill,
    level: 0.44 + 0.14 * fill,
    treble: 2 - 5 * fill,
  };
}

export function jointTone(v: Car, axle: number, seed: number, speed: number) {
  const { rate, level, treble } = color(v, axle);
  let hash = seed;
  for (const ch of v.id) hash = (Math.imul(hash, 31) + ch.charCodeAt(0)) >>> 0;
  const variant = Math.abs(hash + Math.round(axle * v.facing * 100));
  const force = Math.min(1, 0.25 + speed / 14);
  return {
    index: ((variant ^ (variant >>> 4)) >>> 0) % JOINT_TAKES,
    rate: rate * (0.97 + 0.01 * (seed % 7)),
    level: level * force,
    treble,
  };
}
