import type { Consist, GameState, Vehicle } from '../shared/types';
import { turnArrival, type TurnOption } from './journey-turns';
import { COUPLER_GAP, locate, routeTo } from './track';
import { reversedCopy } from './journey-reversal';

type Stop = { edgeId: string; distance: number };
const signs = [1, -1] as const;
export function coupledAhead(s: GameState, v: Vehicle, facing: number) {
  const ids = s.consists.find((c) => c.vehicleIds.includes(v.id))?.vehicleIds;
  if (!ids) return 0;
  const at = ids.indexOf(v.id);
  const ahead = facing === v.facing ? ids.slice(0, at) : ids.slice(at + 1);
  return ahead.reduce((n, id) => n + s.vehicles[id].length + COUPLER_GAP, 0);
}

export function craneOptions(
  s: GameState,
  v: Vehicle,
  site: Stop,
  offset: (sign: number) => number | null,
) {
  const { edgeId } = site;
  const length = s.network.edges[edgeId].geometry.length;
  return signs.flatMap((direction) =>
    signs.flatMap((facing): TurnOption[] => {
      const along = offset(direction * facing);
      if (along === null) return [];
      const reach = v.length / 2 + coupledAhead(s, v, facing);
      const distance = site.distance - along + direction * reach;
      if (distance < 0 || distance > length) return [];
      return [{ goal: { edgeId, distance }, direction, facing }];
    }),
  );
}

export function craneArrivals(
  s: GameState,
  c: Consist,
  v: Vehicle,
  options: TurnOption[],
  reverse: boolean,
) {
  const copy = reverse ? reversedCopy(s, c) : c;
  const from = locate(s.network, copy.path, copy.head);
  const sign = reverse ? -v.facing : v.facing;
  return options
    .flatMap(({ goal, direction, facing }) => {
      if (facing !== sign) return [];
      const route = routeTo(s.network, from, goal.edgeId, goal.distance, true);
      return route?.legs.at(-1)?.direction === direction
        ? [{ goal, cost: route.distance }]
        : [];
    })
    .sort((a, b) => a.cost - b.cost);
}

export function engineArrival(
  s: GameState,
  c: Consist,
  v: Vehicle,
  options: TurnOption[],
) {
  return (
    craneArrivals(s, c, v, options, false)[0]?.goal ??
    craneArrivals(s, c, v, options, true)[0]?.goal ??
    turnArrival(s, c, options)
  );
}
