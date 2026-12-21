import { bufferStopSetback } from '../shared/buffer-stop';
import { signalName } from '../shared/signal-labels';
import { SIGNAL_STOP_DISTANCE } from './stop-distance';
import type { Consist, GameState } from '../shared/types';
import { limitAhead, limitMessage, stopBoard } from './stop-markers';
import { nextClosedSignal } from './signal-stops';
import { automaticConsist } from './freight';
import { locate, routeTo } from './track';
import { acquireReservation, clearance } from './signalling';
import { emit } from './engine-events';
import {
  powered,
  signalWaitText,
  stopped,
  usesShuntingOnlyTrack,
  validTarget,
  type Goal,
} from './engine-guards';
import type { CommandContext, CommandOf } from './engine-command-types';

type SignalStop = NonNullable<ReturnType<typeof nextClosedSignal>>;
function waitBeforeSignal(
  s: GameState,
  c: Consist,
  signalId: string,
  goal: Goal,
): never {
  c.signalWait = { signalId, ...goal };
  c.plan = goal;
  c.stopReason = 'signal';
  c.status = signalWaitText(signalName(s.network, signalId));
  throw Error(
    `Signal ${signalName(s.network, signalId)}: Halt angefordert. Lok wartet davor.`,
  );
}
function routeProposal(s: GameState, c: Consist, destination: Goal) {
  const front = locate(s.network, c.path, c.head);
  const route = routeTo(
    s.network,
    front,
    destination.edgeId,
    destination.distance,
  );
  if (!route || route.distance < 0.05)
    throw Error(
      'Kein gültiger Fahrweg. Weichenstellung und Fahrtrichtung prüfen.',
    );
  const proposed: Consist = {
    ...c,
    path: [...c.path.slice(0, front.index), ...route.legs],
    target: c.head + route.distance,
  };
  if (
    c.movementMode === 'train' &&
    usesShuntingOnlyTrack(s.network, route.legs)
  )
    throw Error(
      'Lokstation, Ausziehgleis und Anschlüsse nur als Rangierfahrt befahren.',
    );
  return { proposed, distance: route.distance };
}
function bufferDistance(s: GameState, c: Consist) {
  const last = c.path.at(-1)!;
  if (!stopBoard(s.network, last.edgeId, last.direction, ['bufferStop']))
    return Infinity;
  const end = c.path.reduce(
    (sum, l) => sum + s.network.edges[l.edgeId].geometry.length,
    0,
  );
  return end - bufferStopSetback() - c.head;
}
function limitProposal(
  s: GameState,
  c: Consist,
  proposed: Consist,
  distance: number,
  signalStop: SignalStop | null,
) {
  if (c.cab) distance = Math.min(distance, bufferDistance(s, proposed));
  else {
    const limit = limitAhead(
      s,
      proposed.path,
      c.head,
      proposed.target!,
      c.movementMode,
      c.id,
    );
    if (limit) throw Error(limitMessage(limit.marker));
  }
  const free = clearance(s, proposed);
  if (c.movementMode === 'train' && free < distance - 1e-7)
    throw Error(
      'Zugfahrstraße benötigt einen freien Fahrweg. Zum Heranfahren an Wagen Rangierfahrt wählen.',
    );
  if (free < distance - 1e-7) proposed.stopReason = 'occupied';
  else proposed.stopReason = signalStop ? 'signal' : 'destination';
  proposed.target = c.head + Math.min(distance, free);
  if (proposed.target - c.head < 1e-7)
    throw Error('Kein freier Fahrweg vor der Verbandsspitze.');
}
function signalStopFor(
  s: GameState,
  c: Consist,
  goal: Goal,
  prepared: boolean,
) {
  return !c.cab && !prepared && !automaticConsist(s, c)
    ? nextClosedSignal(s, c, goal.edgeId, goal.distance)
    : null;
}
export function proposeMove(
  s: GameState,
  c: Consist,
  originalGoal: Goal,
  prepared = false,
) {
  const signalStop = signalStopFor(s, c, originalGoal, prepared);
  if (signalStop && signalStop.ahead <= SIGNAL_STOP_DISTANCE + 0.05)
    waitBeforeSignal(s, c, signalStop.signalId, originalGoal);
  const { proposed, distance } = routeProposal(
    s,
    c,
    signalStop ?? originalGoal,
  );
  limitProposal(s, c, proposed, distance, signalStop);
  if (signalStop && proposed.stopReason === 'signal')
    proposed.signalWait = { signalId: signalStop.signalId, ...originalGoal };
  else delete proposed.signalWait;
  delete proposed.plan;
  return proposed;
}
export function acceptMove(c: Consist, proposed: Consist) {
  Object.assign(c, proposed);
  if (!proposed.signalWait) delete c.signalWait;
  delete c.plan;
}
export function moveConsist(
  s: GameState,
  c: Consist,
  command: CommandOf<'move'>,
  { prepared }: CommandContext,
) {
  if (!powered(s, c)) throw Error('Dieser Verband benötigt eine Lokomotive.');
  stopped(s, c);
  const edge = validTarget(s, command);
  const originalGoal = { edgeId: command.edgeId, distance: command.distance };
  const proposed = proposeMove(s, c, originalGoal, prepared);
  acquireReservation(s, proposed, prepared);
  acceptMove(c, proposed);
  c.status = 'Beschleunigt';
  emit(s, `Fahrauftrag: ${edge.name}.`);
}
