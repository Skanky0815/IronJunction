import { signalName } from '../shared/signal-labels';
import type { Command, Consist, GameState } from '../shared/types';
import type { CommandContext, CommandOf } from './engine-command-types';
import { driveTo } from './engine-drive-commands';
import { applyCommand } from './engine';
import { pullOutZones } from './pull-out-zones';
import { clearBeyondSignal } from './station-stops';
import { consistLength } from './track';
import { permitted } from './stop-markers';
import { driverCall, radio, voiced } from './radio';

export function startPullOut(
  s: GameState,
  command: CommandOf<'pullOut'>,
  context: CommandContext,
) {
  const c = s.consists.find((c) => c.id === command.consistId);
  if (!c) throw Error('Lokomotive auswählen.');
  const zone = pullOutZones(s.network).find(
    (z) => z.signalId === command.signalId,
  );
  if (!zone) throw Error('An diesem Signal gibt es kein Ausziehgleis.');
  if (c.movementMode !== 'shunt')
    throw Error('Ausziehen nur als Rangierfahrt.');
  const stop = clearBeyondSignal(s.network, zone.signalId, consistLength(s, c));
  const goal = { edgeId: stop.edgeId, distance: stop.distance };
  driveTo(s, { type: 'driveTo', consistId: c.id, ...goal }, context);
  if (stop.beyondLimit && !permitted(s, c.id, zone.markerId))
    c.pullOut = {
      signalId: zone.signalId,
      markerId: zone.markerId,
      ...goal,
      requested: false,
    };
}

function settled(c: Consist) {
  return c.target === null && !c.journey && !c.reverseGoal && !c.signalWait;
}

function request(s: GameState, c: Consist) {
  const pull = c.pullOut!;
  const marker = s.network.stopMarkers.find((m) => m.id === pull.markerId);
  const name = marker?.name ?? pull.markerId;
  pull.requested = true;
  c.status = `Wartet an ${name} auf Freigabe`;
  radio(
    s,
    voiced(driverCall(s, c), 'pull-out-permit', {
      signal: pull.signalId,
      marker: name,
    }),
    `Zum Ausziehen hinter ${signalName(s.network, pull.signalId)}: Erbitte Freigabe über ${name}.`,
  );
}

function resume(s: GameState, c: Consist) {
  const { edgeId, distance } = c.pullOut!;
  delete c.pullOut;
  applyCommand(s, { type: 'driveTo', consistId: c.id, edgeId, distance });
}

export function tickPullOuts(s: GameState) {
  for (const c of s.consists) {
    if (!c.pullOut || !settled(c)) continue;
    if (permitted(s, c.id, c.pullOut.markerId)) resume(s, c);
    else if (!c.pullOut.requested) request(s, c);
  }
}

export function clearPullOut(s: GameState, command: Command) {
  if (command.type === 'shuntPermit') return;
  const own =
    'consistId' in command
      ? s.consists.find((c) => c.id === command.consistId)
      : 'vehicleId' in command
        ? s.consists.find((c) => c.vehicleIds.includes(command.vehicleId))
        : undefined;
  if (own) delete own.pullOut;
}
