import { reservationConflict } from '../simulation/signalling-conflicts';
import { departures } from '../simulation/service-dispatch';
import { neighbourOf } from '../simulation/neighbours';
import type {
  Consist,
  DispatchOffer,
  GameState,
  LineBlockState,
  LineTrain,
  PreparedRoute,
  RouteReservation,
} from '../shared/types';
import { portalOfLine } from '../simulation/portals';
import { virtualLength } from '../simulation/virtual-line';
import { buildPreparedRoute } from '../simulation/prepared-routes';
import { makeReservation, pruneReservation } from '../simulation/signalling';
import { consistLength, pathLength } from '../simulation/track';
import { brakingDistance, speedLimit } from '../simulation/motion';
import { reservationTemplate, shape } from './save-shape';

function invalidNeighbour(s: GameState, line: LineBlockState) {
  const n = neighbourOf(s.network, line.id);
  return (
    !Array.isArray(line.accepted) ||
    !Array.isArray(line.requests) ||
    new Set(line.requests).size !== line.requests.length ||
    line.requests.some(
      (id) =>
        line.accepted.includes(id) ||
        !departures(s, line.id).some((d) => d.consistId === id),
    ) ||
    !Array.isArray(line.arrivals) ||
    new Set(line.accepted).size !== line.accepted.length ||
    line.accepted.some((id) => !s.consists.some((c) => c.id === id)) ||
    !line.arrivals.every(
      (a) =>
        shape(a, { label: '', until: 0 }) &&
        a.until > s.time - 1e-6 &&
        a.until <= s.time + n.dwell + 1e-6,
    ) ||
    line.accepted.length + line.arrivals.length > n.tracks
  );
}

function invalidLineTrain(s: GameState, line: LineBlockState, t: LineTrain) {
  const c = s.consists.find((x) => x.id === t?.consistId);
  return (
    !shape(t, { consistId: '', direction: '', position: 0, speed: 0 }) ||
    t.direction !== line.direction ||
    !c ||
    c.offstage !== portalOfLine(s.network, line.id).id ||
    !Number.isFinite(t.position) ||
    t.position < 0 ||
    t.position > virtualLength(s, line.id) + consistLength(s, c) + 1e-6 ||
    !Number.isFinite(t.speed) ||
    t.speed < 0 ||
    t.speed > 60 ||
    (t.direction === 'outbound' && !line.accepted.includes(t.consistId))
  );
}

function invalidOffer(s: GameState, o: DispatchOffer) {
  return (
    !shape(o, { consistId: '', granted: false }) ||
    !s.consists.some((c) => c.id === o.consistId)
  );
}

function validateVirtualLine(
  s: GameState,
  line: LineBlockState,
  seen: Set<string>,
) {
  if (!Array.isArray(line.trains) || !Array.isArray(line.offers))
    throw Error('Ungültige Außenstrecke.');
  for (const t of line.trains) {
    if (invalidLineTrain(s, line, t) || seen.has(t.consistId))
      throw Error('Ungültiger Zug auf der Außenstrecke.');
    seen.add(t.consistId);
  }
  const offers = new Set(line.offers.map((o) => o?.consistId));
  if (
    offers.size !== line.offers.length ||
    line.offers.some((o) => invalidOffer(s, o) || seen.has(o.consistId))
  )
    throw Error('Ungültige Zugangebote.');
}

function invalidBlock(s: GameState, line: LineBlockState) {
  const b = line.block;
  if (b === undefined) return false;
  if (!b || typeof b !== 'object' || line.direction === 'neutral') return true;
  if (b.kind === 'permission')
    return line.direction !== 'outbound' || Object.keys(b).length !== 1;
  if (
    !['incoming', 'outgoing', 'sent', 'forwarded'].includes(b.kind) ||
    Object.keys(b).sort().join() !== 'consistId,kind,label' ||
    typeof b.consistId !== 'string' ||
    !b.consistId ||
    typeof b.label !== 'string' ||
    !b.label
  )
    return true;
  if ((b.kind === 'incoming') !== (line.direction === 'inbound')) return true;
  return b.kind === 'outgoing' && !s.consists.some((c) => c.id === b.consistId);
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
  const seen = new Set<string>();
  for (const line of s.lineBlocks) {
    if (
      !['neutral', 'inbound', 'outbound'].includes(line.direction) ||
      invalidBlock(s, line) ||
      Object.keys(line)
        .filter((k) => k !== 'block')
        .sort()
        .join() !== 'accepted,arrivals,direction,id,offers,requests,trains'
    )
      throw Error('Ungültiger Streckenblock.');
    if (invalidNeighbour(s, line)) throw Error('Ungültiger Nachbarbahnhof.');
    validateVirtualLine(s, line, seen);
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

export function validateInterlocking(s: GameState) {
  validateLineBlocks(s);
  validateBlockPosts(s);
  validatePreparedRoutes(s);
  validateMovingConsists(s, validateReservations(s));
}
