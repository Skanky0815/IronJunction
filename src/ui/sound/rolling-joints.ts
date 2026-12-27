import { RAIL_METERS, type RollingVehicle } from './rolling-hearing';

export type Knock = { delay: number; index: number };

const LOOKAHEAD = 0.3;
const MAX_KNOCKS_PER_SECOND = 5;
const LONGEST_JUMP_METERS = 100;

export function railKnocks(
  { meters, axles }: RollingVehicle,
  metersPerSecond: number,
  heardUntil: number | undefined,
) {
  const until = meters + metersPerSecond * LOOKAHEAD;
  const known =
    heardUntil !== undefined &&
    heardUntil <= until + LONGEST_JUMP_METERS &&
    heardUntil >= meters - LONGEST_JUMP_METERS;
  const from = known ? Math.max(meters, heardUntil) : meters;
  const perSecond = metersPerSecond / RAIL_METERS;
  const stride = Math.max(1, Math.ceil(perSecond / MAX_KNOCKS_PER_SECOND));
  const knocks = axles.flatMap((axle, index): Knock[] => {
    const first = Math.floor((from + axle) / RAIL_METERS) + 1;
    const last = Math.floor((until + axle) / RAIL_METERS);
    const found: Knock[] = [];
    for (let joint = first; joint <= last; joint++)
      if (joint % stride === 0)
        found.push({
          delay: (joint * RAIL_METERS - axle - meters) / metersPerSecond,
          index: Math.abs(joint + index),
        });
    return found;
  });
  return { knocks, until: Math.max(from, until) };
}
