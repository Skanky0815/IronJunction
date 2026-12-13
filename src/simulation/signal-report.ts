import { shuntingHalt } from './shunting-signal';
import { signalName } from '../shared/signal-labels';
import type { Consist, GameState } from '../shared/types';
import { driverCall, radio, voiced } from './radio';

type Goal = { edgeId: string; distance: number };

export function targetName(s: GameState, goal?: Goal | null) {
  return goal ? (s.network.edges[goal.edgeId]?.name ?? '') : '';
}

export function signalHaltText(signalId: string, target: string) {
  return target
    ? `Stehe vor Signal ${signalId}, will nach ${target}.`
    : `Stehe vor Signal ${signalId}, Ziel bleibt vorgemerkt.`;
}

export function reportSignalHalt(
  s: GameState,
  c: Consist,
  signalId: string,
  target: string,
) {
  if (shuntingHalt(s, c, signalId)) return;
  const name = signalName(s.network, signalId);
  const text = signalHaltText(name, target);
  const lead = c.vehicleIds[0];
  if (
    s.events
      .slice(-30)
      .some(
        (e) =>
          e.message === text &&
          e.radio?.targets.some((t) => t.kind === 'vehicle' && t.id === lead),
      )
  )
    return;
  const call = driverCall(s, c, [{ kind: 'signal', id: signalId }]);
  radio(s, voiced(call, 'signal-halt', { signal: name, target }), text);
}
