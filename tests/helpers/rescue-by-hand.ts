import type { GameState } from '../../src/shared/types';
import { blockAction } from '../../src/simulation/block-form-a';
import { applyCommand, tick } from '../../src/simulation/engine';
import { lineState } from '../../src/simulation/line-blocks';
import { portalById } from '../../src/simulation/portals';
import { requiredSlots } from '../../src/simulation/signal-slots';
import { releaseUsed, setRoute } from './manual-routes';

export type HandRoute = { signalId: string; edgeId: string };

const consistOf = (s: GameState, id: string) =>
  s.consists.find((c) => c.vehicleIds.includes(id))!;

export function runUntil(s: GameState, done: () => boolean, seconds = 3600) {
  s.paused = false;
  for (let i = 0; i < seconds * 20 && !done(); i++) tick(s);
  return done();
}

export function tripOf(s: GameState, id: string) {
  return s.transfers.trips.find((t) => t.locomotiveId === id);
}

function clearSignal(s: GameState, { signalId, edgeId }: HandRoute) {
  setRoute(s, signalId, edgeId);
  const signal = s.network.signals.find((x) => x.id === signalId)!;
  for (const slot of requiredSlots(s, signal))
    applyCommand(s, { type: 'signal', signalId: slot.id, enabled: true });
  for (const hp of [1, 2] as const)
    if (!signal.enabled)
      applyCommand(s, { type: 'signal', signalId, enabled: true, hp });
}

function workBlock(s: GameState, lineId: string) {
  const action = blockAction(s, lineState(s, lineId));
  if (action) applyCommand(s, action);
}

export function admitByHand(s: GameState, id: string, entry: HandRoute[]) {
  const { lineId } = portalById(s.network, tripOf(s, id)!.portalId);
  applyCommand(s, { type: 'grantDispatch', consistId: consistOf(s, id).id });
  runUntil(s, () => consistOf(s, id).status.startsWith('Wartet vor Signal'));
  for (const route of entry) clearSignal(s, route);
  const arrived = runUntil(s, () => !tripOf(s, id));
  workBlock(s, lineId);
  for (const { signalId } of entry)
    applyCommand(s, { type: 'signal', signalId, enabled: false });
  releaseUsed(s);
  return arrived;
}

export function dispatchByHand(s: GameState, id: string, exit: HandRoute[]) {
  const trip = tripOf(s, id)!;
  const { lineId } = portalById(s.network, trip.portalId);
  applyCommand(s, { type: 'offerTransfer', tripId: trip.id });
  runUntil(s, () =>
    lineState(s, lineId).accepted.includes(consistOf(s, id).id),
  );
  applyCommand(s, {
    type: 'requestLinePermission',
    lineId,
    direction: 'outbound',
  });
  for (const route of exit) clearSignal(s, route);
  return runUntil(s, () => {
    workBlock(s, lineId);
    return !s.vehicles[id];
  });
}
