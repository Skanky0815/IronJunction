import type { Consist, GameState } from '../../src/shared/types';
import {
  makeReservation,
  pruneReservation,
} from '../../src/simulation/signalling';
// Older snapshots retained the full authority until manual release.
export function oldAuthorities(s: GameState) {
  s.reservations = s.reservations.map((r) => {
    const c = s.consists.find((c) => c.id === r.consistId)!;
    const full = makeReservation(
      s,
      { ...c, target: r.end },
      r.start,
      r.headAtStart,
    );
    full.phase = r.phase;
    delete (full as Partial<typeof full>).released;
    return full;
  });
}
export function oldEntranceSignals(s: GameState) {
  s.network.signals = s.network.signals.filter(
    (sig) => !['Vn', 'SpI'].includes(sig.id),
  );
  const n = s.network.signals.find((sig) => sig.id === 'N')!;
  n.interlockingId = 'Ai';
  n.name = 'Einfahrt Industrie';
  s.network.interlockings.find((box) => box.id === 'Fo')!.switchIds = [
    'W03',
    'W04',
    'W09',
  ];
  s.network.interlockings.find((box) => box.id === 'Fo')!.point = {
    x: 1050,
    y: 375,
  };
  s.network.interlockings = s.network.interlockings.filter(
    (box) => box.id !== 'Ai',
  );
  delete n.arms;
  s.network.signals.find((sig) => sig.id === 'F')!.name = 'Einfahrt Ostkopf';
  s.network.interlockings.splice(2, 0, {
    id: 'Ai',
    name: 'Anschlüsse Industrie',
    point: { x: 1320, y: 320 },
    switchIds: [],
  });
  for (const sig of s.network.signals)
    if (['SpS', 'SpM'].includes(sig.id)) sig.interlockingId = 'Ai';
  s.network.interlockings.find((box) => box.id === 'Ai')!.switchIds = [
    'W05',
    'W06',
  ];
}
export function oldExitSignals(s: GameState) {
  oldEntranceSignals(s);
  s.network.signals = s.network.signals.filter(
    (sig) => !['Q', 'P1', 'Q1'].includes(sig.id),
  );
  const p = s.network.signals.find((sig) => sig.id === 'P')!;
  p.name = 'Gruppenausfahrt Übergabe I / II / III';
  p.position = { edgeId: 'de', distance: 25, direction: 1 };
  s.reservations = s.reservations.map((r) => {
    const c = s.consists.find((c) => c.id === r.consistId)!;
    const next = makeReservation(
      s,
      { ...c, target: r.end },
      r.start,
      r.headAtStart,
    );
    next.phase = r.phase;
    next.released = r.released;
    pruneReservation(s, c, next);
    return next;
  });
}
export function oldNetworkSignals(s: GameState) {
  oldExitSignals(s);
  s.network.signals = s.network.signals.filter(
    (sig) => !['B', 'V'].includes(sig.id),
  );
  s.network.edges.lead.name = 'Westliches Ausziehgleis';
}
export function prunedReservation(
  s: GameState,
  c: Consist,
  start: number,
  head: number,
) {
  const r = makeReservation(s, c, start, head);
  pruneReservation(s, c, r);
  return r;
}

import legacyNetwork from '../../src/persistence/fixtures/network-v2.json';
import legacyStock from '../../src/persistence/fixtures/stock-v2.json';
import { createWorld } from '../../src/simulation/world';
export function legacyState(version: 1 | 2) {
  const s: Record<string, unknown> = {
    ...createWorld(),
    version,
    network: structuredClone(legacyNetwork),
    vehicles: structuredClone(legacyStock),
    reservations: [],
  };
  s.consists = createWorld().consists.map((c) => {
    const old: Record<string, unknown> = {
      id: c.id,
      vehicleIds: c.vehicleIds,
      path: c.path,
      head: c.head,
      target: null,
      speed: 0,
      status: 'Bereit',
    };
    if (version === 2) {
      old.acceleration = 0;
      old.stopReason = 'destination';
    }
    return old;
  });
  delete s.orders;
  delete s.interlockingMode;
  if (version === 1) {
    delete s.reservations;
    delete (s.network as Record<string, unknown>).interlockings;
  }
  return s;
}
