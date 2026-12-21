import { serviceTrainAt, approachService } from './engine-service-arrival';
import { locate } from './track';
import { overSlagPit, slagPitGoal } from './slag-pit';
import type { Consist, GameState } from '../shared/types';
import type { CommandContext, CommandOf } from './engine-command-types';
import { inDepot } from './service';
import { workshopGoal, workshopKind } from './workshop-goal';

function pitApproach(s: GameState, c: Consist, edgeId?: string) {
  const length = s.vehicles[c.vehicleIds[0]].length;
  const center = locate(s.network, c.path, c.head - length / 2);
  const goal = slagPitGoal(s.network, length, 1, edgeId);
  if (
    goal &&
    center.edgeId === goal.edgeId &&
    center.distance > goal.distance - length / 2
  )
    return slagPitGoal(s.network, length, -1, edgeId);
  return goal;
}

export function driveToWorkshop(
  s: GameState,
  command: CommandOf<'driveToWorkshop' | 'driveToSlagPit'>,
  context: CommandContext,
) {
  const c = serviceTrainAt(s, command.vehicleId, context);
  const slag = command.type === 'driveToSlagPit';
  const kind = slag ? 'deslag' : workshopKind(command.edgeId, s.network);
  if (c.vehicleIds.length !== 1)
    throw Error('Lok allein ohne Wagen zum Versorgungsstand fahren.');

  const goal = slag
    ? pitApproach(s, c, command.edgeId)
    : workshopGoal(s.network, command.edgeId);
  if (!goal) throw Error('Versorgungsstand nicht vorhanden.');
  const aligned = slag
    ? overSlagPit(s, c, goal.edgeId)
    : inDepot(s, c, goal.edgeId);
  return approachService(s, c, context, kind, aligned ? null : goal);
}
