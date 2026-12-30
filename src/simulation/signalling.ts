import { coupledSwitch } from '../shared/coupled-switches';
import { preparedMatches, associatedGroundSignals } from './prepared-routes';
import type {
  Consist,
  GameState,
  Leg,
  PreparedRoute,
  RouteReservation,
} from '../shared/types';
import { COUPLER_GAP, consistLength, occupancy } from './track';
import { blockTouches, trainRouteObstruction } from './blocks';
import { lineConflict, takeLinePermission } from './line-blocks';
import { emit } from './engine';
import { occupantsLabel, routeLabel } from './labels';
import { makeReservation } from './signalling-reservation';
import {
  allReservations,
  crossingOccupants,
  reservationConflict,
  switchOccupants,
} from './signalling-conflicts';

export { SWITCH_CLEARANCE, makeReservation } from './signalling-reservation';
export {
  allReservations,
  crossingOccupants,
  reservationConflict,
  switchOccupants,
} from './signalling-conflicts';
export {
  signalAspect,
  signalHasRoute,
  signalLocked,
} from './signalling-aspects';
export { signalFlankReason } from './signalling-flank';

function occupantsOf(s: GameState, occupants: { consistId: string }[]) {
  return occupantsLabel(
    s,
    occupants.map((o) => o.consistId),
  );
}

export function switchLockReason(
  s: GameState,
  switchId: string,
): string | null {
  const partner = coupledSwitch(s.network, switchId);
  return (
    ownLockReason(s, switchId) ??
    (partner ? ownLockReason(s, partner.id) : null)
  );
}

function ownLockReason(s: GameState, switchId: string): string | null {
  const sw = s.network.switches.find((x) => x.id === switchId);
  if (!sw) return 'Unbekannte Weiche';
  const route = allReservations(s).find((r) =>
    r.switches.some((l) => l.switchId === switchId),
  );
  if (route) return `Fahrstraße ${routeLabel(s, route)}`;
  const flank = allReservations(s).find((r) =>
    r.flankSwitches.some((l) => l.switchId === switchId),
  );
  if (flank) return `Flankenschutz für Fahrstraße ${routeLabel(s, flank)}`;
  const fouling = switchOccupants(s, sw);
  if (fouling.length)
    return `Weichenbereich durch Fahrzeuge belegt: ${occupantsOf(s, fouling)}`;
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

export function blockedRouteHint(
  s: GameState,
  signalId: string,
  reason: string,
) {
  const occupied = reason.split('. Zugfahrstraßen')[0];
  const ground = associatedGroundSignals(s, signalId).map((sig) => sig.id);
  return `${occupied}. Hauptsignal bleibt bis zur Räumung auf Halt${ground.length ? `; Rangierfahrt über ${ground.join('/')} bis an das Hindernis möglich` : ''}.`;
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
      ? `Kreuzungsbereich durch Fahrzeuge belegt: ${occupantsOf(s, fouling)}`
      : null;
}

function takeOverPreparedRoutes(
  s: GameState,
  c: Consist,
  matching: PreparedRoute[],
) {
  if (s.interlockingMode === 'manual')
    for (const p of matching) p.usedBy = c.id;
  else
    s.preparedRoutes = (s.preparedRoutes ?? []).filter(
      (p) => !matching.includes(p),
    );
}

function movementReservation(s: GameState, c: Consist) {
  const previous = c.cab?.rolling
    ? s.reservations.find((r) => r.consistId === c.id)
    : undefined;
  if (!previous) return makeReservation(s, c);
  const reservation = makeReservation(
    s,
    c,
    previous.start,
    previous.headAtStart,
  );
  pruneReservation(s, c, reservation);
  return reservation;
}
export function acquireReservation(s: GameState, c: Consist, prepared = false) {
  const reservation = movementReservation(s, c);
  if (c.cab) {
    const conflict = reservationConflict(s, reservation);
    if (conflict) throw Error(conflict);
  } else admitRoute(s, c, reservation, prepared);
  s.reservations = [
    ...s.reservations.filter((r) => r.consistId !== c.id),
    reservation,
  ];
}
function admitRoute(
  s: GameState,
  c: Consist,
  reservation: RouteReservation,
  prepared: boolean,
) {
  if (prepared) reservation.phase = 'set';
  const matching = (s.preparedRoutes ?? []).filter((p) =>
    preparedMatches(s, c, reservation, p),
  );
  const remaining = (s.preparedRoutes ?? []).filter(
    (p) => !matching.includes(p),
  );
  const conflict = admissionConflict(
    { ...s, preparedRoutes: remaining },
    reservation,
    c.path,
  );
  if (conflict) throw Error(conflict);
  for (const message of takeLinePermission(s, reservation, c.path))
    emit(s, message);
  takeOverPreparedRoutes(s, c, matching);
}

export function holdReservation(s: GameState, c: Consist) {
  for (const r of s.reservations) if (r.consistId === c.id) r.phase = 'held';
}

export function cancelReservation(s: GameState, c: Consist) {
  s.reservations = s.reservations.filter((r) => r.consistId !== c.id);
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
  r.flankSwitches = r.flankSwitches.filter((l) => rear <= l.releaseAt + 1e-7);
  r.flankSignals = r.flankSignals.filter((l) => rear <= l.releaseAt + 1e-7);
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
