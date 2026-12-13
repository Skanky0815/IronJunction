import type { GameState } from '../shared/types';
import type { CommandContext, CommandOf } from './engine-command-types';
import { waterCraneGoal } from './water-crane-goal';
import { driveTo } from './engine-drive-commands';
import { automaticConsist } from './freight';
import { stopped } from './engine-guards';
import { startService } from './engine-consist-commands';
export function driveToWaterCrane(
  s: GameState,
  command: CommandOf<'driveToWaterCrane' | 'driveToSand'>,
  context: CommandContext,
) {
  const c = s.consists.find((c) => c.vehicleIds.includes(command.vehicleId));
  if (!c) throw Error('Lokomotive auswählen.');
  if (!context.automatic && automaticConsist(s, c))
    throw Error('Dieser Zug wird vom Streckendienst geführt.');
  stopped(s, c);
  const kind = command.type === 'driveToSand' ? 'sand' : 'water';
  const goal = waterCraneGoal(s, command.vehicleId, command.craneId, kind);
  if (!goal) {
    delete c.journey;
    delete c.plan;
    delete c.signalWait;
    startService(s, c, { type: 'service', consistId: c.id, kind });
    return;
  }
  driveTo(s, { type: 'driveTo', consistId: c.id, ...goal }, context);
  const target = c.journey?.final ?? c.journey;
  if (target?.edgeId === goal.edgeId && target.distance === goal.distance)
    c.journey!.service = kind;
}
