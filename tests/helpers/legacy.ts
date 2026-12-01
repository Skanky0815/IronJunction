import { locate } from '../../src/simulation/track';
import { composite, parallelOffset } from '../../src/simulation/geometry';
import { buildTurnouts, findCrossings } from '../../src/simulation/trackwork';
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
export function oldFoSignals(s: GameState) {
  s.network.signals.find((sig) => sig.id === 'B')!.interlockingId = 'Fw';
  const original = structuredClone(s.network);
  s.network.nodes.depot.point = { x: -230, y: 470 };
  s.network.edges.depot.geometry = composite(
    parallelOffset({ x: 70, y: 350 }, Math.PI, 300, -120),
  );
  s.network.signals = s.network.signals.filter((sig) => sig.id !== 'Vv');
  s.network.nodes.saw.point = { x: 1490, y: 180 };
  s.network.nodes.mine.point = { x: 1620, y: 540 };
  s.network.edges.saw.geometry = composite(
    parallelOffset({ x: 1250, y: 350 }, 0, 240, -170),
  );
  s.network.edges.mine.geometry = composite(
    parallelOffset({ x: 1360, y: 350 }, 0, 260, 190),
  );
  const points: Record<string, { x: number; y: number }> = {
    Fw: { x: 330, y: 375 },
    Fo: { x: 1050, y: 375 },
    Ai: { x: 1320, y: 320 },
    Bw: { x: 40, y: 380 },
  };
  for (const box of s.network.interlockings) box.point = points[box.id];
  for (const id of ['SpS', 'SpM'])
    s.network.signals.find((sig) => sig.id === id)!.position.distance = 70;
  s.network.turnouts = buildTurnouts(s.network);
  s.network.crossings = findCrossings(s.network);

  const distanceOnOldEdge = (edgeId: string, distance: number) =>
    Math.max(
      0,
      distance -
        (original.edges[edgeId].geometry.length -
          s.network.edges[edgeId].geometry.length),
    );
  const coordinateOnOldPath = (
    path: GameState['consists'][number]['path'],
    coordinate: number,
  ) => {
    const point = locate(original, path, coordinate),
      leg = path[point.index];
    const prefix = path
      .slice(0, point.index)
      .reduce((sum, p) => sum + s.network.edges[p.edgeId].geometry.length, 0);
    const distance = distanceOnOldEdge(leg.edgeId, point.distance);
    return (
      prefix +
      (leg.direction === 1
        ? distance
        : s.network.edges[leg.edgeId].geometry.length - distance)
    );
  };
  for (const c of s.consists) {
    c.head = coordinateOnOldPath(c.path, c.head);
    if (c.target !== null) c.target = coordinateOnOldPath(c.path, c.target);
    for (const goal of [c.journey, c.plan, c.signalWait])
      if (goal) goal.distance = distanceOnOldEdge(goal.edgeId, goal.distance);
  }
  for (const r of s.reservations) {
    const c = s.consists.find((c) => c.id === r.consistId)!;
    r.start = coordinateOnOldPath(c.path, r.start);
    r.headAtStart = coordinateOnOldPath(c.path, r.headAtStart);
    r.end = coordinateOnOldPath(c.path, r.end);
  }
  for (const p of s.preparedRoutes)
    p.distance = distanceOnOldEdge(p.edgeId, p.distance);
  s.network.signals.find((sig) => sig.id === 'F')!.position.distance = 100;
  const ground = s.network.signals.find((sig) => sig.id === 'SpO')!;
  if (ground) {
    ground.position.distance = 90;
    delete ground.trainControlledBy;
  }
}
export function oldEntranceSignals(s: GameState) {
  oldFoSignals(s);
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
