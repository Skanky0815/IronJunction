import { SHED_HALF_WIDTH } from './engine-shed-layout';

export const SHED_ANNEX = {
  from: -15.6,
  to: -4.4,
  inner: -SHED_HALF_WIDTH,
  outer: -SHED_HALF_WIDTH - 4.6,
  plinth: 0.4,
  eave: 3.4,
  high: 4.5,
  wall: 0.32,
  overhang: 0.35,
};

export const behindAnnex = (x: number) =>
  x > SHED_ANNEX.from && x < SHED_ANNEX.to;

export function annexRoofZ(y: number) {
  const { inner, outer, eave, high } = SHED_ANNEX;
  return high + ((y - inner) * (eave - high)) / (outer - inner);
}
