import { signalName } from '../shared/signal-labels';
import { switchLabel } from '../shared/switch-labels';
import { trainRouteObstruction } from './blocks';
import { blockSignalReason } from './block-signals';
import type {
  GameState,
  RouteReservation,
  Switch,
  TrackCrossing,
} from '../shared/types';
import { COUPLER_GAP, occupancy } from './track';
import { occupantsLabel, routeLabel } from './labels';
import { SWITCH_CLEARANCE } from './signalling-reservation';
import { flankConflict } from './signalling-flank';

type Occupation = ReturnType<typeof occupancy>[number];

export function allReservations(s: GameState) {
  return [
    ...s.reservations,
    ...(s.preparedRoutes ?? []).map((p) => p.reservation),
  ];
}

export function otherReservations(s: GameState, consistId: string) {
  return [
    ...s.reservations.filter((x) => x.consistId !== consistId),
    ...(s.preparedRoutes ?? [])
      .filter(
        (p) => p.usedBy !== consistId && p.reservation.consistId !== consistId,
      )
      .map((p) => p.reservation),
  ];
}

function foulsSwitch(s: GameState, sw: Switch, o: Occupation) {
  const layout = s.network.turnouts.find((t) => t.switchId === sw.id);
  const extent = layout?.clearance[o.edgeId] ?? SWITCH_CLEARANCE;
  const edge = s.network.edges[o.edgeId];
  return edge.from === sw.nodeId
    ? o.low < extent
    : o.high > edge.geometry.length - extent;
}

export function lockedSwitches(s: GameState) {
  const reserved = new Set<string>();
  for (const r of allReservations(s)) {
    for (const lock of r.switches) reserved.add(lock.switchId);
    for (const lock of r.flankSwitches) reserved.add(lock.switchId);
  }
  const occupied = occupancy(s);
  return s.network.switches.filter(
    (sw) =>
      reserved.has(sw.id) || occupied.some((o) => occupiesSwitch(s, sw, o)),
  );
}

function occupiesSwitch(s: GameState, sw: Switch, o: Occupation) {
  return (
    (sw.stem === o.edgeId || sw.branches.includes(o.edgeId)) &&
    foulsSwitch(s, sw, o)
  );
}

export function switchOccupants(s: GameState, sw: Switch, except?: string) {
  return occupancy(s).filter(
    (o) => o.consistId !== except && occupiesSwitch(s, sw, o),
  );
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

function intersects(
  a: { low: number; high: number },
  b: { low: number; high: number },
) {
  return (
    Math.min(a.high, b.high) - Math.max(a.low, b.low) > -COUPLER_GAP + 1e-6
  );
}

function occupantsOf(s: GameState, occupants: Occupation[]) {
  return occupantsLabel(
    s,
    occupants.map((o) => o.consistId),
  );
}

function sectionConflict(
  s: GameState,
  r: RouteReservation,
  resourcesOnly: boolean,
) {
  const occupied = resourcesOnly
    ? []
    : occupancy(s).filter((o) => o.consistId !== r.consistId);
  for (const section of r.sections) {
    const blocking = occupied.filter(
      (o) => o.edgeId === section.edgeId && intersects(section, o),
    );
    if (blocking.length)
      return `Gleis ${s.network.edges[section.edgeId].name} ist belegt durch ${occupantsOf(s, blocking)}.`;
    for (const other of otherReservations(s, r.consistId))
      if (
        other.sections.some(
          (o) => o.edgeId === section.edgeId && intersects(section, o),
        )
      )
        return `Fahrstraßenkonflikt mit ${routeLabel(s, other)}.`;
  }
  return null;
}

function switchConflict(
  s: GameState,
  r: RouteReservation,
  resourcesOnly: boolean,
) {
  for (const lock of r.switches) {
    const sw = s.network.switches.find((x) => x.id === lock.switchId)!;
    const fouling = resourcesOnly ? [] : switchOccupants(s, sw, r.consistId);
    if (fouling.length)
      return `${switchLabel(s.network, sw.id)}: Weichenbereich belegt durch ${occupantsOf(s, fouling)}.`;
    const other = otherReservations(s, r.consistId).find((x) =>
      x.switches.some((l) => l.switchId === lock.switchId),
    );
    if (other)
      return `${switchLabel(s.network, sw.id)}: Fahrstraßenkonflikt mit ${routeLabel(s, other)}.`;
  }
  return null;
}

function signalConflict(s: GameState, r: RouteReservation) {
  for (const authorization of r.signals) {
    const signal = s.network.signals.find(
      (x) => x.id === authorization.signalId,
    );
    if (signal?.blockPost) {
      const reason = blockSignalReason(s, signal, r.consistId);
      if (reason) return reason;
      continue;
    }
    if (r.phase !== 'set' && !signal?.enabled)
      return `Signal ${signalName(s.network, authorization.signalId)}: Halt angefordert. Zuerst im Stellwerk freigeben.`;
  }
  return null;
}

function crossingConflict(
  s: GameState,
  r: RouteReservation,
  resourcesOnly: boolean,
) {
  for (const lock of r.crossings) {
    const crossing = s.network.crossings.find((c) => c.id === lock.crossingId)!;
    const fouling = resourcesOnly
      ? []
      : crossingOccupants(s, crossing, r.consistId);
    if (fouling.length)
      return `${crossing.id}: Kreuzungsbereich belegt durch ${occupantsOf(s, fouling)}.`;
    const other = otherReservations(s, r.consistId).find((x) =>
      x.crossings.some((l) => l.crossingId === lock.crossingId),
    );
    if (other)
      return `${crossing.id}: Fahrstraßenkonflikt mit ${routeLabel(s, other)}.`;
  }
  return null;
}

function outboundBlockConflict(s: GameState, r: RouteReservation) {
  if (r.mode !== 'train' || !r.consistId.startsWith('V-')) return null;
  const sections = r.sections.filter((part) =>
    s.network.lines.some((line) => line.edges.includes(part.edgeId)),
  );
  if (!sections.length) return null;
  const block = trainRouteObstruction(s, { consistId: r.consistId, sections });
  return block ? block.name + ' ist belegt.' : null;
}

export function reservationConflict(
  s: GameState,
  r: RouteReservation,
  resourcesOnly = false,
): string | null {
  return (
    sectionConflict(s, r, resourcesOnly) ??
    (resourcesOnly ? null : outboundBlockConflict(s, r)) ??
    switchConflict(s, r, resourcesOnly) ??
    signalConflict(s, r) ??
    crossingConflict(s, r, resourcesOnly) ??
    flankConflict(s, r)
  );
}
