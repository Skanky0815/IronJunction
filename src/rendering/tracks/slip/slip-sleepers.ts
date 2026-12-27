import { placeAssembly, point } from '../../modular/assembly';
import { SLEEPER, sleeperTimber } from '../sleeper-model';
import { HALF_GAUGE, SLIP_ANGLE } from './slip-routes';
import type { SlipRoute } from './slip-routes';
import { FROG_DISTANCE } from './slip-profiles';
import { ROD_GAP } from './slip-rods';

const BISECTOR = SLIP_ANGLE / 2;
const COUNT = 55;
const SLIDING = { from: 3.2, to: 9.4 };

const indexAt = (t: number) =>
  Math.round((t - ROD_GAP.start) / ROD_GAP.spacing);
const pairedIndices = () => {
  const ends = [0, COUNT - 1],
    frog = FROG_DISTANCE + 1.3,
    heel = 3.6;
  return [
    ...ends,
    indexAt(-frog),
    indexAt(frog),
    indexAt(-heel),
    indexAt(heel),
  ];
};

export function slipJointGrid() {
  return { pairs: pairedIndices(), grid: ROD_GAP, yaw: BISECTOR };
}

export type SlipTimber = {
  id: string;
  origin: { x: number; y: number };
  yaw: number;
  low: number;
  high: number;
  seats: number[];
  sliding: boolean;
};

export function slipTimbers(routes: SlipRoute[]): SlipTimber[] {
  const pairs = pairedIndices(),
    delta = (SLEEPER.width + SLEEPER.pairGap) / 2;
  return Array.from(
    { length: COUNT },
    (_, i) => ROD_GAP.start + i * ROD_GAP.spacing,
  ).flatMap((t, i) =>
    (pairs.includes(i) ? [-delta, delta] : [0]).map((shift, k) =>
      timber(routes, t + shift, `${i}-${k}`, BISECTOR, slipSliding),
    ),
  );
}

export function slipSleepers(timbers: SlipTimber[]) {
  const parts = timbers.map((t) => ({
    ...sleeperTimber(
      `slip-sleeper-${t.id}`,
      0,
      t.low,
      t.high,
      t.seats,
      t.sliding,
    ),
    origin: point(t.origin.x, t.origin.y),
    yaw: t.yaw,
  }));
  return placeAssembly({ id: 'slip-sleepers', parts }, {});
}

const slipSliding = (t: number) =>
  Math.abs(t) >= SLIDING.from && Math.abs(t) <= SLIDING.to;

export function timber(
  routes: SlipRoute[],
  t: number,
  id: string,
  axis: number,
  sliding: (t: number) => boolean,
): SlipTimber {
  const seats = railSeats(routes, t, axis);
  return {
    id,
    origin: { x: t * Math.cos(axis), y: t * Math.sin(axis) },
    yaw: axis,
    low: Math.min(...seats) - 0.55,
    high: Math.max(...seats) + 0.55,
    seats,
    sliding: sliding(t),
  };
}

function railSeats(routes: SlipRoute[], t: number, axis: number) {
  const origin = { x: t * Math.cos(axis), y: t * Math.sin(axis) },
    n = { x: -Math.sin(axis), y: Math.cos(axis) },
    seats: number[] = [];
  for (const r of routes)
    for (const offset of [-HALF_GAUGE, HALF_GAUGE]) {
      const at = (l: number) =>
        r.frame({ x: origin.x + n.x * l, y: origin.y + n.y * l });
      for (let l = -5; l < 5; l += 0.05) {
        const a = at(l),
          b = at(l + 0.05);
        if (
          a.s >= r.start &&
          a.s <= r.start + r.length &&
          (a.offset - offset) * (b.offset - offset) <= 0
        )
          seats.push(
            l + (0.05 * (offset - a.offset)) / (b.offset - a.offset || 1),
          );
      }
    }
  return seats.length ? seats : [-HALF_GAUGE, HALF_GAUGE];
}
