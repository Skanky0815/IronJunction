import { serviceTrainAt, approachService } from './engine-service-arrival';
import type { GameState } from '../shared/types';
import type { CommandContext, CommandOf } from './engine-command-types';
import { waterCraneGoal } from './water-crane-goal';
export function driveToWaterCrane(
  s: GameState,
  command: CommandOf<'driveToWaterCrane' | 'driveToSand'>,
  context: CommandContext,
) {
  const c = serviceTrainAt(s, command.vehicleId, context);

  const kind = command.type === 'driveToSand' ? 'sand' : 'water';
  const goal = waterCraneGoal(s, command.vehicleId, command.craneId, kind);
  return approachService(s, c, context, kind, goal);
}
