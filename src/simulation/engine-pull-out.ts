import { signalName } from '../shared/signal-labels';
import type { Command, Consist, GameState } from '../shared/types';
import type { CommandContext, CommandOf } from './engine-command-types';
import { stopped } from './engine-guards';
import { driveTo, locomotiveFor } from './engine-drive-commands';
import { applyCommand } from './engine';
import { pullOutZones } from './pull-out-zones';
import { pullOutTarget } from './pull-out-goals';
import { consistLength } from './track';
import { permitted } from './stop-markers';
import { driverCall, radio, voiced } from './radio';

export function startPullOut(
  s: GameState,
  command: CommandOf<'pullOut'>,
  context: CommandContext,
) {
  const c = locomotiveFor(s, command.consistId, context.automatic);
  const zone = pullOutZones(s.network).find(
    (z) => z.signalId === command.signalId,
  );
  if (!zone) throw Error('An diesem Signal gibt es kein Ausziehgleis.');
  if (c.movementMode !== 'shunt')
    throw Error('Ausziehen nur als Rangierfahrt.');
  const stop = pullOutTarget(s.network, zone.signalId, consistLength(s, c));
  const goal = { edgeId: stop.edgeId, distance: stop.distance };
  if (stop.beyondLimit && !permitted(s, c.id, zone.markerId)) {
    stopped(s, c);
    if (!settled(c)) throw Error('Laufenden Fahrauftrag zuerst beenden.');
    c.pullOut = {
      signalId: zone.signalId,
      markerId: zone.markerId,
      ...goal,
      requested: false,
    };
    return;
  }
  driveTo(s, { type: 'driveTo', consistId: c.id, ...goal }, context);
}

function settled(c: Consist) {
  return c.target === null && !c.journey && !c.reverseGoal && !c.signalWait;
}

function request(s: GameState, c: Consist) {
  const pull = c.pullOut!;
  const marker = s.network.stopMarkers.find((m) => m.id === pull.markerId);
  const name = marker?.name ?? pull.markerId;
  const signal = signalName(s.network, pull.signalId);
  pull.requested = true;
  c.status = `Wartet auf Freigabe über ${name}`;
  radio(
    s,
    voiced(driverCall(s, c), 'pull-out-permit', {
      signal,
      marker: name,
    }),
    `Zum Ausziehen hinter ${signal}: Erbitte Freigabe über ${name}.`,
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
