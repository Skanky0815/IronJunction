import { neighbourOf } from '../simulation/neighbours';
import type {
  Consist,
  GameState,
  LineBlockState,
  PreparedRoute,
  RouteReservation,
} from '../shared/types';
import { LINE_MAX_TRAVEL_TIME } from '../simulation/line-run';
import { buildPreparedRoute } from '../simulation/prepared-routes';
import {
  makeReservation,
  pruneReservation,
  reservationConflict,
} from '../simulation/signalling';
import { consistLength, pathLength } from '../simulation/track';
import { brakingDistance, speedLimit } from '../simulation/motion';
import { reservationTemplate, shape } from './save-shape';

function invalidNeighbour(s: GameState, line: LineBlockState) {
  const n = neighbourOf(s.network, line.id);
  return (
    !Array.isArray(line.accepted) ||
    !Array.isArray(line.arrivals) ||
    new Set(line.accepted).size !== line.accepted.length ||
    line.accepted.some((id) => !s.consists.some((c) => c.id === id)) ||
    !line.arrivals.every(
      (a) =>
        shape(a, { label: '', until: 0 }) &&
        a.until > s.time - 1e-6 &&
        a.until <= s.time + n.dwell + 1e-6,
    ) ||
    line.accepted.length + line.arrivals.length > n.tracks ||
    (line.returning !== null &&
      !line.accepted.includes(line.returning.consistId))
  );
}

function invalidReturning(s: GameState, line: LineBlockState) {
  const r = line.returning!,
    train = s.consists.find((c) => c.id === r?.consistId);
  return (
    typeof r !== 'object' ||
    Object.keys(r).sort().join() !== 'consistId,releaseAt' ||
    !Number.isFinite(r.releaseAt) ||
    r.releaseAt < s.time - 1e-6 ||
    r.releaseAt > s.time + LINE_MAX_TRAVEL_TIME + 1e-6 ||
    line.direction !== 'outbound' ||
    !train ||
    train.offstage !== line.id
  );
}

export function validateLineBlocks(s: GameState) {
  if (
    !Array.isArray(s.lineBlocks) ||
    s.lineBlocks.map((line) => line.id).join() !==
      s.network.lines
        .map((line) => line.id)
        .sort((a, b) => a.localeCompare(b))
        .join()
  )
    throw Error('Ungültige Streckenblöcke.');
  for (const line of s.lineBlocks) {
    if (
      !['inbound', 'outbound'].includes(line.direction) ||
      Object.keys(line).sort().join() !==
        'accepted,arrivals,direction,id,returning'
    )
      throw Error('Ungültiger Streckenblock.');
    if (invalidNeighbour(s, line)) throw Error('Ungültiger Nachbarbahnhof.');
    if (line.returning === null) continue;
    if (invalidReturning(s, line)) throw Error('Ungültiger Rückblock.');
  }
}

function validatePreparedShape(
  s: GameState,
  p: PreparedRoute,
  preparedIds: Set<string>,
) {
  const template = {
    id: '',
    signalId: '',
    edgeId: '',
    distance: 0,
    path: [{ edgeId: '', direction: 1 }],
    reservation: reservationTemplate,
  };
  if (!shape(p, template) || preparedIds.has(p.id))
    throw Error('Ungültige vorbereitete Fahrstraße.');
  if (
    p.usedBy !== undefined &&
    (typeof p.usedBy !== 'string' || s.interlockingMode !== 'manual')
  )
    throw Error('Ungültige vorbereitete Fahrstraße.');
}

function preparedConflict(s: GameState, p: PreparedRoute) {
  return p.usedBy
    ? reservationConflict(s, { ...p.reservation, consistId: p.usedBy }, true)
    : reservationConflict(s, p.reservation);
}

export function validateBlockPosts(s: GameState) {
  const posts = [
    ...new Set(
      s.network.signals.flatMap((sig) =>
        sig.blockPost ? [sig.blockPost] : [],
      ),
    ),
  ];
  if (
    !Array.isArray(s.blockPosts) ||
    s.blockPosts.length !== posts.length ||
    s.blockPosts.some(
      (p, i) =>
        p?.id !== posts[i] ||
        typeof p.automatic !== 'boolean' ||
        Object.keys(p).sort().join() !== 'automatic,id',
    )
  )
    throw Error('Ungültige Blockstellen.');
}
export function validatePreparedRoutes(s: GameState) {
  const preparedIds = new Set<string>();
  for (const p of s.preparedRoutes) {
    validatePreparedShape(s, p, preparedIds);
    const expected = buildPreparedRoute(
      s,
      p.signalId,
      p.edgeId,
      p.distance,
      false,
      p.usedBy,
    );
    if (
      JSON.stringify(p) !== JSON.stringify(expected) ||
      preparedConflict(s, p)
    )
      throw Error(
        'Manipulierte oder widersprüchliche vorbereitete Fahrstraße.',
      );
    preparedIds.add(p.id);
  }
}

function invalidReservation(
  s: GameState,
  r: RouteReservation,
  c: Consist,
  owners: Set<string>,
) {
  return (
    !['set', 'active', 'held'].includes(r.phase) ||
    r.mode !== c.movementMode ||
    (r.phase !== 'held') !== (c.target !== null) ||
    owners.has(c.id) ||
    (r.released &&
      (r.phase !== 'active' ||
        r.switches.length > 0 ||
        r.crossings.length > 0)) ||
    r.start < 0 ||
    r.headAtStart > c.head + 1e-6 ||
    Math.abs(r.headAtStart - r.start - consistLength(s, c)) > 1e-6 ||
    r.start > c.head - consistLength(s, c) + 1e-6 ||
    r.end < (c.target ?? c.head) - 1e-6 ||
    r.end > pathLength(s.network, c.path) + 1e-6
  );
}

function validateReservationContent(
  s: GameState,
  r: RouteReservation,
  c: Consist,
) {
  const expected = makeReservation(
    s,
    { ...c, target: r.end },
    r.start,
    r.headAtStart,
  );
  expected.phase = r.phase;
  expected.released = r.released;
  pruneReservation(s, c, expected);
  if (JSON.stringify(r) !== JSON.stringify(expected))
    throw Error('Unvollständige oder manipulierte Fahrstraße.');
  for (const lock of r.switches)
    if (
      s.network.switches.find((sw) => sw.id === lock.switchId)?.active !==
      lock.branch
    )
      throw Error('Weichenstellung widerspricht Fahrstraße.');
  if (reservationConflict(s, r))
    throw Error('Konflikt im reservierten Fahrweg.');
}

export function validateReservations(s: GameState) {
  const owners = new Set<string>();
  for (const r of s.reservations) {
    const c = s.consists.find((c) => c.id === r.consistId);
    if (!c || invalidReservation(s, r, c, owners))
      throw Error('Ungültige Fahrstraßenreservierung.');
    if (r.phase === 'set' && (c.speed !== 0 || c.acceleration !== 0))
      throw Error('Festgelegte Fahrt darf noch nicht rollen.');
    owners.add(c.id);
    validateReservationContent(s, r, c);
  }
  return owners;
}

export function validateMovingConsists(s: GameState, owners: Set<string>) {
  for (const c of s.consists)
    if (c.target !== null) {
      if (!owners.has(c.id)) throw Error('Fahrt ohne Fahrstraßenreservierung.');
      if (
        c.speed > speedLimit(s, c) + 1e-6 ||
        brakingDistance(c.speed) > c.target - c.head + 1e-6
      )
        throw Error('Ungültige Bewegung oder unzureichender Bremsweg.');
    }
}
