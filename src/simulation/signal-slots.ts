import { heldSignalRoute } from './route-levers';
import { trainRouteObstruction } from './blocks';
import { signalName } from '../shared/signal-labels';
import type { GameState, Signal } from '../shared/types';
import {
  groupShuntSignals,
  jointShuntSignals,
  slotMain,
} from './interlocking-system';
import { signalHasRoute } from './signalling-aspects';

export function requiredSlots(s: GameState, main: Signal): Signal[] {
  if (main.kind !== 'semaphore' || main.blockPost) return [];
  return [
    ...jointShuntSignals(s.network, main.id),
    ...groupShuntSignals(s.network, main.id).filter(
      (sig) => signalHasRoute(s, sig.id) || !!heldSignalRoute(s, sig),
    ),
  ];
}

function mainPulled(s: GameState, main: Signal) {
  return (
    main.enabled && (signalHasRoute(s, main.id) || !!heldSignalRoute(s, main))
  );
}

export function slotLockReason(
  s: GameState,
  signal: Signal,
  enabled: boolean,
): string | null {
  if (enabled) {
    const missing = requiredSlots(s, signal).find((sig) => !sig.enabled);
    if (missing)
      return `Erst Gleissperrsignal ${signalName(s.network, missing.id)} auf Fahrt stellen`;
    if (
      s.interlockingMode !== 'manual' ||
      !jointShuntSignals(s.network, signal.id).length
    )
      return null;
    const route = s.preparedRoutes.find(
      (p) => !p.usedBy && p.signalId === signal.id,
    );
    const block = route && trainRouteObstruction(s, route.reservation);
    return block ? `${block.name} belegt. Nur Rangierfahrt möglich.` : null;
  }
  const main = slotMain(s.network, signal);
  if (!main || !mainPulled(s, main)) return null;
  if (!requiredSlots(s, main).includes(signal)) return null;
  return `Durch Hauptsignal ${main.id} verschlossen; erst ${main.id} auf Halt stellen`;
}
