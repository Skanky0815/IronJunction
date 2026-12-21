import { serviceTrainAt, approachService } from './engine-service-arrival';
import type { GameState } from '../shared/types';
import type { CommandContext, CommandOf } from './engine-command-types';
import { coalCraneGoal } from './coal-crane-goal';
export function driveToCoalCrane(
  s: GameState,
  command: CommandOf<'driveToCoalCrane'>,
  context: CommandContext,
) {
  const c = serviceTrainAt(s, command.vehicleId, context);

  const goal = coalCraneGoal(s, command.vehicleId, command.craneId);
  return approachService(s, c, context, 'coal', goal);
}
