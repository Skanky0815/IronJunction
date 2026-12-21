import type { Consist, GameState, Vehicle } from '../shared/types';
import type { TurnOption } from './journey-turns';
import { locate, routeTo } from './track';
import { reversedCopy } from './journey-reversal';

type Stop = { edgeId: string; distance: number };
const signs = [1, -1] as const;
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
      const distance = site.distance - along + (direction * v.length) / 2;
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
