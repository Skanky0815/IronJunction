import type { TurnOption } from './journey-turns';
import type { GameState, Vehicle, ServiceKind, Arrival } from '../shared/types';
import type { Goal } from './engine-guards';
import { coalOptions } from './coal-crane-goal';
import { coalCraneSites } from './coal-sites';
import { sandSites } from './sand-service';
import { supplyOptions } from './water-crane-goal';
import { waterCraneSites, craneStops } from './water-cranes';

export function validSupplyGoal(
  s: GameState,
  v: Vehicle,
  kind: ServiceKind,
  target: Goal,
  arrival?: Arrival,
) {
  if (v.kind !== 'locomotive') return false;
  const n = s.network;
  const matches = ({ goal, direction, facing }: TurnOption) =>
    (arrival === undefined ||
      (arrival?.direction === direction && arrival.facing === facing)) &&
    goal.edgeId === target.edgeId &&
    goal.distance === target.distance;
  if (kind === 'coal')
    return coalCraneSites(n).some(
      (site) =>
        site.edgeId === target.edgeId && coalOptions(s, v, site).some(matches),
    );
  if (kind !== 'water' && kind !== 'sand') return false;
  const stops =
    kind === 'sand'
      ? sandSites(n)
      : waterCraneSites(n).flatMap((site) => craneStops(n, site));
  return stops.some(
    (site) =>
      site.edgeId === target.edgeId && supplyOptions(s, v, site).some(matches),
  );
}
