import { locate } from './track';
import { SMOKEBOX_TRACK } from './service-spans';
import { overSlagPit, slagPitGoal } from './slag-pit';
import type { Consist, GameState } from '../shared/types';
import type { CommandContext, CommandOf } from './engine-command-types';
import { driveTo } from './engine-drive-commands';
import { automaticConsist } from './freight';
import { stopped } from './engine-guards';
import { startService } from './engine-consist-commands';
import { inDepot } from './service';
import { workshopGoal, workshopKind } from './workshop-goal';

function pitApproach(s: GameState, c: Consist) {
  const length = s.vehicles[c.vehicleIds[0]].length;
  const center = locate(s.network, c.path, c.head - length / 2);
  const goal = slagPitGoal(s.network, length, 1);
  if (
    goal &&
    center.edgeId === SMOKEBOX_TRACK &&
    center.distance > goal.distance - length / 2
  )
    return slagPitGoal(s.network, length, -1);
  return goal;
}

export function driveToWorkshop(
  s: GameState,
  command: CommandOf<'driveToWorkshop' | 'driveToSlagPit'>,
  context: CommandContext,
) {
  const c = s.consists.find((c) => c.vehicleIds.includes(command.vehicleId));
  const slag = command.type === 'driveToSlagPit';
  const kind = slag ? 'deslag' : workshopKind(command.edgeId);
  if (!c) throw Error('Lokomotive auswählen.');
  if (!context.automatic && automaticConsist(s, c))
    throw Error('Dieser Zug wird vom Streckendienst geführt.');
  if (c.vehicleIds.length !== 1)
    throw Error('Lok allein ohne Wagen zum Versorgungsstand fahren.');
  stopped(s, c);
  const goal = slag
    ? pitApproach(s, c)
    : workshopGoal(s.network, command.edgeId);
  if (!goal) throw Error('Versorgungsstand nicht vorhanden.');
  if (slag ? overSlagPit(s, c) : inDepot(s, c, goal.edgeId))
    return startService(s, c, { type: 'service', consistId: c.id, kind });
  driveTo(s, { type: 'driveTo', consistId: c.id, ...goal }, context);
  const target = c.journey?.final ?? c.journey;
  if (target?.edgeId === goal.edgeId && target.distance === goal.distance)
    c.journey!.service = kind;
}
