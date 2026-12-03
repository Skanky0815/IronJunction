import type { GameState } from '../shared/types';
import type { CommandContext, CommandOf } from './engine-command-types';
import { coalCraneGoal } from './coal-crane-goal';
import { driveTo } from './engine-drive-commands';
import { automaticConsist } from './freight';
import { stopped } from './engine-guards';
import { emit } from './engine-events';
export function driveToCoalCrane(
  s: GameState,
  command: CommandOf<'driveToCoalCrane'>,
  context: CommandContext,
) {
  const c = s.consists.find((c) => c.vehicleIds.includes(command.vehicleId));
  if (!c) throw Error('Lokomotive auswählen.');
  if (!context.automatic && automaticConsist(s, c))
    throw Error('Dieser Zug wird vom Streckendienst geführt.');
  stopped(s, c);
  const goal = coalCraneGoal(s, command.vehicleId, command.craneId);
  if (!goal) {
    delete c.journey;
    delete c.plan;
    delete c.signalWait;
    emit(
      s,
      'Lok steht bereits passend am Bekohlungskran. Bekohlen kann begonnen werden.',
    );
    return;
  }
  driveTo(s, { type: 'driveTo', consistId: c.id, ...goal }, context);
}
