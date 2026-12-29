import type { Consist, GameState, Vehicle } from '../shared/types';
import { reachable, reversedCopy } from './journey-reach';
import { planTurns } from './journey-turns';
import { neighbourPortal } from './neighbour-connection';
import { atExit, exitGoal } from './portals';
import { working } from './locomotive-condition';
import { locate } from './track';
import {
  FORMATION_FINES,
  type FormationViolation,
} from './transfer-formation-rules';

export const PUSHED_MESSAGE =
  'Die Übergabe wird geschoben. Setze die Zuglok vor die Wagen.';

function flipped(ids: string[], turns: number) {
  return turns % 2 ? ids.toReversed() : ids;
}

function plannedOrder(
  s: GameState,
  c: Consist,
  goal: ReturnType<typeof exitGoal>,
) {
  if (reachable(s, c, goal)) return c.vehicleIds;
  const back = reversedCopy(s, c);
  if (reachable(s, back, goal)) return back.vehicleIds;
  const ahead = planTurns(s, c, goal);
  if (ahead) return flipped(c.vehicleIds, ahead.length);
  const behind = planTurns(s, back, goal);
  return behind ? flipped(back.vehicleIds, behind.length) : null;
}

export function exitOrder(s: GameState, c: Consist, neighbourId: string) {
  const portal = neighbourPortal(s.network, neighbourId, 'outbound');
  if (!portal) return null;
  if (atExit(s.network, portal, locate(s.network, c.path, c.head)))
    return c.vehicleIds;
  return plannedOrder(s, c, exitGoal(s.network, portal));
}

export function pushedViolation(
  vehicles: Vehicle[] | null,
): FormationViolation[] {
  const lead = vehicles?.findIndex(working) ?? -1;
  const wagons = vehicles?.some((v) => v.kind !== 'locomotive');
  return lead > 0 && wagons
    ? [
        {
          code: 'pushed',
          fine: FORMATION_FINES.pushed,
          message: PUSHED_MESSAGE,
        },
      ]
    : [];
}
