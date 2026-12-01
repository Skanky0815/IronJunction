import {
  signalControlsMovement,
  trainMainForGround,
} from './interlocking-system';
import { preparedMatches, associatedGroundSignals } from './prepared-routes';
import type {
  Consist,
  GameState,
  Leg,
  RouteReservation,
  Switch,
  TrackCrossing,
} from '../shared/types';
import { COUPLER_GAP, consistLength, occupancy } from './track';
import { blockTouches, trainRouteObstruction } from './blocks';
import { lineConflict, takeLinePermission } from './line-blocks';
import { emit } from './engine';
import { occupantsLabel, routeLabel } from './labels';
export const SWITCH_CLEARANCE = 5;
export function allReservations(s: GameState) {
  return [
    ...s.reservations,
    ...(s.preparedRoutes ?? []).map((p) => p.reservation),
  ];
}
// Routes that authorize signals: a route already used by a passage in the
// manual interlocking keeps its locks but grants no further movement.
function authorizingReservations(s: GameState) {
  return [
    ...s.reservations,
    ...(s.preparedRoutes ?? [])
      .filter((p) => !p.usedBy)
      .map((p) => p.reservation),
  ];
}
// Resources held by others. A used route protects against every movement
// except the consist that has passed it; its locked points stay unchanged.
function otherReservations(s: GameState, consistId: string) {
  return [
    ...s.reservations.filter((x) => x.consistId !== consistId),
    ...(s.preparedRoutes ?? [])
      .filter(
        (p) => p.usedBy !== consistId && p.reservation.consistId !== consistId,
      )
      .map((p) => p.reservation),
  ];
}
export function switchOccupants(s: GameState, sw: Switch, except?: string) {
  const adjacent = [sw.stem, ...sw.branches];
  const layout = s.network.turnouts.find((t) => t.switchId === sw.id);
  return occupancy(s).filter(
    (o) =>
      o.consistId !== except &&
      adjacent.includes(o.edgeId) &&
      (s.network.edges[o.edgeId].from === sw.nodeId
        ? o.low < (layout?.clearance[o.edgeId] ?? SWITCH_CLEARANCE)
        : o.high >
          s.network.edges[o.edgeId].geometry.length -
            (layout?.clearance[o.edgeId] ?? SWITCH_CLEARANCE)),
  );
}
export function switchLockReason(
  s: GameState,
  switchId: string,
): string | null {
  const sw = s.network.switches.find((x) => x.id === switchId);
  if (!sw) return 'Unbekannte Weiche';
  const route = allReservations(s).find((r) =>
    r.switches.some((l) => l.switchId === switchId),
  );
  if (route) return `Fahrstraße ${routeLabel(s, route)}`;
  const fouling = switchOccupants(s, sw);
  if (fouling.length)
    return `Weichenbereich durch Fahrzeuge belegt: ${occupantsLabel(
      s,
      fouling.map((o) => o.consistId),
    )}`;
  return null;
}
export function clearance(s: GameState, c: Consist) {
  let result = Infinity,
    start = 0;
  const occupied = occupancy(s).filter((o) => o.consistId !== c.id);
  for (const l of c.path) {
    const length = s.network.edges[l.edgeId].geometry.length;
    for (const o of occupied.filter((o) => o.edgeId === l.edgeId)) {
      const low = start + (l.direction === 1 ? o.low : length - o.high),
        high = start + (l.direction === 1 ? o.high : length - o.low);
      if (high >= c.head - 1e-7)
        result = Math.min(result, Math.max(0, low - c.head - COUPLER_GAP));
    }
    start += length;
  }
  return result;
}
export function makeReservation(
  s: GameState,
  c: Consist,
  start = c.head - consistLength(s, c),
  headAtStart = c.head,
): RouteReservation {
  const end = c.target ?? c.head;
  const r: RouteReservation = {
    released: false,
    mode: c.movementMode,
    id: `F-${c.id}`,
    phase: c.target === null ? 'held' : 'active',
    consistId: c.id,
    start,
    headAtStart,
    end,
    sections: [],
    switches: [],
    crossings: [],
    signals: [],
  };
  let coordinate = 0;
  for (let i = 0; i < c.path.length; i++) {
    const leg = c.path[i],
      e = s.network.edges[leg.edgeId],
      length = e.geometry.length;
    const low = Math.max(0, start - coordinate),
      high = Math.min(length, end - coordinate);
    if (high > low + 1e-9)
      r.sections.push({
        edgeId: leg.edgeId,
        legIndex: i,
        low: leg.direction === 1 ? low : length - high,
        high: leg.direction === 1 ? high : length - low,
        releaseAt: coordinate + high,
      });
    for (const [nodeId, at] of [
      [leg.direction === 1 ? e.from : e.to, coordinate],
      [leg.direction === 1 ? e.to : e.from, coordinate + length],
    ] as const) {
      const sw = s.network.switches.find((x) => x.nodeId === nodeId);
      if (!sw) continue;
      const extent =
        s.network.turnouts.find((t) => t.switchId === sw.id)?.clearance[
          leg.edgeId
        ] ?? SWITCH_CLEARANCE;
      const outgoing = at === coordinate;
      const entry = outgoing ? at : at - extent,
        exit = outgoing ? at + extent : at;
      if (exit < start - 1e-7 || entry > end + 1e-7) continue;
      const existing = r.switches.find((l) => l.switchId === sw.id);
      if (existing) existing.releaseAt = Math.max(existing.releaseAt, exit);
      else
        r.switches.push({
          switchId: sw.id,
          branch: sw.active,
          releaseAt: exit,
        });
    }
    for (const crossing of s.network.crossings) {
      const m = crossing.members.find((m) => m.edgeId === leg.edgeId);
      if (!m) continue;
      const entry =
          coordinate + (leg.direction === 1 ? m.low : length - m.high),
        exit = coordinate + (leg.direction === 1 ? m.high : length - m.low);
      if (exit < start - 1e-7 || entry > end + 1e-7) continue;
      const existing = r.crossings.find((l) => l.crossingId === crossing.id);
      if (existing) existing.releaseAt = Math.max(existing.releaseAt, exit);
      else r.crossings.push({ crossingId: crossing.id, releaseAt: exit });
    }
    for (const signal of s.network.signals) {
      if (!signalControlsMovement(s.network, signal, c.movementMode)) continue;
      if (
        signal.position.edgeId !== leg.edgeId ||
        signal.position.direction !== leg.direction
      )
        continue;
      const at =
        coordinate +
        (leg.direction === 1
          ? signal.position.distance
          : length - signal.position.distance);
      if (at < headAtStart - 1e-7 || at > end + 1e-7) continue;
      r.signals.push({ signalId: signal.id, passAt: at, releaseAt: at + 1 });
    }
    coordinate += length;
  }
  return r;
}
function intersects(
  a: { low: number; high: number },
  b: { low: number; high: number },
) {
  return (
    Math.min(a.high, b.high) - Math.max(a.low, b.low) > -COUPLER_GAP + 1e-6
  );
}
// `resourcesOnly` skips vehicle occupation: a route already used in the
// manual interlocking may contain the vehicles that passed it.
export function reservationConflict(
  s: GameState,
  r: RouteReservation,
  resourcesOnly = false,
): string | null {
  const occupied = resourcesOnly
    ? []
    : occupancy(s).filter((o) => o.consistId !== r.consistId);
  for (const section of r.sections) {
    const blocking = occupied.filter(
      (o) => o.edgeId === section.edgeId && intersects(section, o),
    );
    if (blocking.length)
      return `Gleis ${s.network.edges[section.edgeId].name} ist belegt durch ${occupantsLabel(
        s,
        blocking.map((o) => o.consistId),
      )}.`;
    for (const other of otherReservations(s, r.consistId))
      if (
        other.sections.some(
          (o) => o.edgeId === section.edgeId && intersects(section, o),
        )
      )
        return `Fahrstraßenkonflikt mit ${routeLabel(s, other)}.`;
  }
  for (const lock of r.switches) {
    const sw = s.network.switches.find((x) => x.id === lock.switchId)!;
    const fouling = resourcesOnly ? [] : switchOccupants(s, sw, r.consistId);
    if (fouling.length)
      return `${sw.id}: Weichenbereich belegt durch ${occupantsLabel(
        s,
        fouling.map((o) => o.consistId),
      )}.`;
    const other = otherReservations(s, r.consistId).find((x) =>
      x.switches.some((l) => l.switchId === lock.switchId),
    );
    if (other)
      return `${sw.id}: Fahrstraßenkonflikt mit ${routeLabel(s, other)}.`;
  }
  for (const authorization of r.signals) {
    const signal = s.network.signals.find(
      (x) => x.id === authorization.signalId,
    );
    if (r.phase !== 'set' && !signal?.enabled)
      return `Signal ${authorization.signalId}: Halt angefordert. Zuerst im Stellwerk freigeben.`;
  }
  for (const lock of r.crossings) {
    const crossing = s.network.crossings.find((c) => c.id === lock.crossingId)!;
    const fouling = resourcesOnly
      ? []
      : crossingOccupants(s, crossing, r.consistId);
    if (fouling.length)
      return `${crossing.id}: Kreuzungsbereich belegt durch ${occupantsLabel(
        s,
        fouling.map((o) => o.consistId),
      )}.`;
    const other = otherReservations(s, r.consistId).find((x) =>
      x.crossings.some((l) => l.crossingId === lock.crossingId),
    );
    if (other)
      return `${crossing.id}: Fahrstraßenkonflikt mit ${routeLabel(s, other)}.`;
  }
  return null;
}
// Granting a route: the persistent resource check plus track clear detection
// for train routes. Every block a train route enters must be free; shunting
// routes may enter occupied blocks and end at the coupling position. Only
// applied when a route is granted, never to already granted routes.
export function admissionConflict(
  s: GameState,
  r: RouteReservation,
  path?: Leg[],
): string | null {
  const conflict = reservationConflict(s, r) ?? lineConflict(s, r, path);
  if (conflict || r.mode !== 'train') return conflict;
  const block = trainRouteObstruction(s, r);
  if (!block) return null;
  const occupants = occupancy(s)
    .filter((o) => o.consistId !== r.consistId && blockTouches(block, o))
    .map((o) => o.consistId);
  return `${block.name} ist belegt durch ${occupantsLabel(s, occupants)}. Zugfahrstraßen benötigen freie Blöcke; zum Heranfahren an Wagen Rangierfahrt wählen.`;
}
// Notice shown when a route into an occupied block is locked anyway.
export function blockedRouteHint(
  s: GameState,
  signalId: string,
  reason: string,
) {
  const occupied = reason.split('. Zugfahrstraßen')[0];
  const ground = associatedGroundSignals(s, signalId).map((sig) => sig.id);
  return `${occupied}. Hauptsignal bleibt bis zur Räumung auf Halt${ground.length ? `; Rangierfahrt über ${ground.join('/')} bis an das Hindernis möglich` : ''}.`;
}
export function crossingOccupants(
  s: GameState,
  crossing: TrackCrossing,
  except?: string,
) {
  return occupancy(s).filter(
    (o) =>
      o.consistId !== except &&
      crossing.members.some(
        (m) =>
          m.edgeId === o.edgeId &&
          Math.min(m.high, o.high) > Math.max(m.low, o.low) + 1e-7,
      ),
  );
}
export function crossingLockReason(s: GameState, id: string) {
  const crossing = s.network.crossings.find((c) => c.id === id);
  if (!crossing) return 'Unbekannte Kreuzung';
  const r = allReservations(s).find((r) =>
    r.crossings.some((c) => c.crossingId === id),
  );
  const fouling = crossingOccupants(s, crossing);
  return r
    ? `Fahrstraße ${routeLabel(s, r)}`
    : fouling.length
      ? `Kreuzungsbereich durch Fahrzeuge belegt: ${occupantsLabel(
          s,
          fouling.map((o) => o.consistId),
        )}`
      : null;
}
export function acquireReservation(s: GameState, c: Consist, prepared = false) {
  const reservation = makeReservation(s, c);
  if (prepared) reservation.phase = 'set';
  const matching = (s.preparedRoutes ?? []).filter((p) =>
    preparedMatches(s, c, reservation, p),
  );
  const conflict = admissionConflict(
    {
      ...s,
      preparedRoutes: (s.preparedRoutes ?? []).filter(
        (p) => !matching.includes(p),
      ),
    },
    reservation,
    c.path,
  );
  if (conflict) throw Error(conflict);
  for (const message of takeLinePermission(s, reservation, c.path))
    emit(s, message);
  // Automatic interlocking: the movement takes the prepared route over and
  // releases it progressively. Manual interlocking: the route stays locked
  // as used route until the player releases it (#21).
  if (s.interlockingMode === 'manual')
    for (const p of matching) p.usedBy = c.id;
  else
    s.preparedRoutes = (s.preparedRoutes ?? []).filter(
      (p) => !matching.includes(p),
    );
  s.reservations = [
    ...s.reservations.filter((r) => r.consistId !== c.id),
    reservation,
  ];
}
export function holdReservation(s: GameState, c: Consist) {
  for (const r of s.reservations) if (r.consistId === c.id) r.phase = 'held';
}
export function cancelReservation(s: GameState, c: Consist) {
  s.reservations = s.reservations.filter((r) => r.consistId !== c.id);
}

export function signalHasRoute(s: GameState, id: string) {
  return (
    authorizingReservations(s).some(
      (r) =>
        (r.phase === 'set' || r.phase === 'active') &&
        r.signals.some((a) => a.signalId === id),
    ) ||
    s.preparedRoutes.some(
      (p) =>
        !p.usedBy &&
        p.reservation.mode === 'train' &&
        associatedGroundSignals(s, p.signalId).some((sig) => sig.id === id),
    )
  );
}
export function signalLocked(s: GameState, id: string) {
  return s.reservations.some(
    (r) => r.phase !== 'set' && r.signals.some((a) => a.signalId === id),
  );
}
export function signalAspect(
  s: GameState,
  id: string,
): 'halt' | 'proceed' | 'diverging' {
  const signal = s.network.signals.find((x) => x.id === id);
  if (!signal) return 'halt';
  if (signal.kind === 'distant') {
    const main = s.network.signals.find(
      (sig) => sig.id === signal.distantFor && sig.kind === 'semaphore',
    );
    return main && signalAspect(s, main.id) !== 'halt' ? 'proceed' : 'halt';
  }
  const combinedMain = trainMainForGround(s.network, signal);
  if (combinedMain && signalAspect(s, combinedMain.id) !== 'halt')
    return 'proceed';
  if (!signal.enabled) return 'halt';
  const route = authorizingReservations(s).find(
    (r) =>
      (r.phase === 'active' || r.phase === 'set') &&
      r.signals.some(
        (a) =>
          a.signalId === id &&
          (s.consists.find((c) => c.id === r.consistId)?.head ??
            r.headAtStart) <=
            a.passAt + 1e-7,
      ),
  );
  // A locked train route into an occupied block keeps its main signal at
  // Halt until the block is free; shunting via the ground signal remains.
  if (
    route &&
    signal.kind === 'semaphore' &&
    route.mode === 'train' &&
    s.preparedRoutes.some((p) => p.reservation === route) &&
    trainRouteObstruction(s, route)
  )
    return 'halt';
  if (!route)
    return signal.kind === 'ground' &&
      s.preparedRoutes.some(
        (p) =>
          !p.usedBy &&
          p.reservation.mode === 'train' &&
          associatedGroundSignals(s, p.signalId).some((sig) => sig.id === id),
      )
      ? 'proceed'
      : 'halt';
  if (signal.kind === 'ground' || signal.groupEdges || signal.arms === 1)
    return 'proceed';
  const box = s.network.interlockings.find(
    (b) => b.id === signal.interlockingId,
  )!;
  return route.switches.some(
    (l) =>
      box.switchIds.includes(l.switchId) &&
      s.network.switches.find((sw) => sw.id === l.switchId)!.branches[1] ===
        l.branch,
  )
    ? 'diverging'
    : 'proceed';
}

export function pruneReservation(
  s: GameState,
  c: Consist,
  r: RouteReservation,
) {
  const rear = c.head - consistLength(s, c);
  r.switches = r.switches.filter((l) => rear <= l.releaseAt + 1e-7);
  r.crossings = r.crossings.filter((l) => rear <= l.releaseAt + 1e-7);
  r.signals = r.signals.filter((l) => rear <= l.releaseAt + 1e-7);
  r.sections = r.sections.flatMap((section) => {
    const leg = c.path[section.legIndex],
      e = s.network.edges[section.edgeId];
    const start = c.path
      .slice(0, section.legIndex)
      .reduce((sum, l) => sum + s.network.edges[l.edgeId].geometry.length, 0);
    const passed = Math.max(0, rear - start);
    const low =
      leg.direction === 1 ? Math.max(section.low, passed) : section.low;
    const high =
      leg.direction === -1
        ? Math.min(section.high, e.geometry.length - passed)
        : section.high;
    return high > low + 1e-9 ? [{ ...section, low, high }] : [];
  });
}
export function canReleaseMoving(r: RouteReservation) {
  return (
    r.phase === 'active' &&
    !r.released &&
    !r.switches.length &&
    !r.crossings.length
  );
}
