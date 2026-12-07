import type { GameState } from '../shared/types';
import type { CommandContext, CommandOf } from './engine-command-types';
import { driveTo } from './engine-drive-commands';
import { automaticConsist } from './freight';
import { stopped } from './engine-guards';
import { startService } from './engine-consist-commands';
import { inDepot } from './service';
import { workshopGoal } from './workshop-goal';

export function driveToWorkshop(
  s: GameState,
  command: CommandOf<'driveToWorkshop'>,
  context: CommandContext,
) {
  const c = s.consists.find((c) => c.vehicleIds.includes(command.vehicleId));
  const goal = workshopGoal(s.network);
  if (!c || !goal) throw Error('Lokomotive auswählen.');
  if (!context.automatic && automaticConsist(s, c))
    throw Error('Dieser Zug wird vom Streckendienst geführt.');
  if (c.vehicleIds.length !== 1)
    throw Error('Lok allein ohne Wagen in den Schuppen fahren.');
  stopped(s, c);
  if (inDepot(s, c)) {
    delete c.journey;
    delete c.plan;
    delete c.signalWait;
    return startService(s, c, {
      type: 'service',
      consistId: c.id,
      kind: 'repair',
    });
  }
  driveTo(s, { type: 'driveTo', consistId: c.id, ...goal }, context);
  const target = c.journey?.final ?? c.journey;
  if (target?.edgeId === goal.edgeId && target.distance === goal.distance)
    c.journey!.service = 'repair';
}
