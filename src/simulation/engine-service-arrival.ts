import type { Consist, GameState, ServiceKind } from '../shared/types';
import type { CommandContext } from './engine-command-types';
import { driveTo } from './engine-drive-commands';
import { automaticConsist } from './freight';
import { stopped, type Goal } from './engine-guards';
import { startService } from './engine-consist-commands';

export function serviceTrainAt(
  s: GameState,
  vehicleId: string,
  context: CommandContext,
) {
  const c = s.consists.find((c) => c.vehicleIds.includes(vehicleId));
  if (!c || s.vehicles[vehicleId]?.kind !== 'locomotive')
    throw Error('Lokomotive auswählen.');
  if (!context.automatic && automaticConsist(s, c))
    throw Error('Dieser Zug wird vom Streckendienst geführt.');
  stopped(s, c);
  return c;
}
function approachCoupled(
  s: GameState,
  c: Consist,
  context: CommandContext,
  goal: Goal | null,
) {
  if (!goal)
    throw Error(
      'Die Lok steht richtig. Loks trennen, dann den Dienst starten.',
    );
  driveTo(s, { type: 'driveTo', consistId: c.id, ...goal }, context);
}
export function approachService(
  s: GameState,
  c: Consist,
  context: CommandContext,
  kind: ServiceKind,
  goal: Goal | null,
) {
  if (c.vehicleIds.length > 1) return approachCoupled(s, c, context, goal);
  if (!goal)
    return startService(s, c, { type: 'service', consistId: c.id, kind });
  driveTo(s, { type: 'driveTo', consistId: c.id, ...goal }, context);
  const target = c.journey?.final ?? c.journey;
  if (target?.edgeId === goal.edgeId && target.distance === goal.distance)
    c.journey!.service = kind;
}
