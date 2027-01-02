import { automaticPlatform } from './regional-platform';
import { inServiceHours } from './service-day';
import { passengerFor } from './linked-rotation';
import { regularRun, manualService, type OperatingRun } from './operating-runs';
import { operation, runEnds, scheduledPlatform } from './run-intent';
import { plannedMoves } from './station-moves';
import { goodsGoal } from './scheduled-exchange';
import { counterPlatform } from './counter-plan';
import { movesAlong } from './station-routes';
import { exitGoal } from './portals';
import { consistLength } from './track';
import { throughPlatform, markerFits, availablePlatform } from './train-goals';
import { stationArrival, stationOf, stationTrackFree } from './station-arrival';
import { PW_DETACHED_PHASES } from './freight-pw';
import { passengerTrack } from './passenger-crossings';
import type { Consist, GameState, ThroughServiceId } from '../shared/types';
import { occupancy } from './track';
import {
  freightCollectMoves,
  freightInboundMoves,
  passengerMoves,
} from './station-moves';
import {
  haltsAtPlatform,
  throughIndex,
  throughMoves,
  type Move,
} from './through-routes';
import { overtakeAwaited, overtaker } from './overtaking';

export type Itinerary = {
  moves: Move[];
  index: number;
  current: string[];
  id?: string;
  awaits?: { id: string; move: number };
};

function standing(s: GameState, c: Consist) {
  if (c.offstage) return [];
  return [
    ...new Set(
      occupancy(s)
        .filter((o) => o.consistId === c.id)
        .map((o) => o.edgeId),
    ),
  ];
}

const passengerIndex = {
  scheduled: 0,
  approaching: 0,
  atSignal: 1,
  arriving: 1,
  boarding: 2,
  departing: 2,
};

function passengerItinerary(s: GameState, c: Consist): Itinerary {
  const p = passengerFor(s, c.id)!;
  return {
    moves: passengerMoves(s.network, p.direction, passengerTrack(s, p)),
    index: passengerIndex[p.phase],
    current: standing(s, c),
  };
}

const freightInboundIndex: Record<string, number> = {
  scheduled: 0,
  requested: 0,
  approaching: 0,
  atSignal: 1,
  arriving: 1,
  clearingWest: 2,
  returnEast: 3,
  pwClearingWest: 4,
  pwBypass: 5,
  pwClearingEast: 6,
  pwCoupling: 7,
  pwLeaving: 8,
};
const freightCollectIndex: Record<string, number> = {
  pwArriving: 0,
  pwClearingWest: 1,
  pwBypass: 2,
  pwClearingEast: 3,
  pwCoupling: 4,
  pwReturnForPickup: 5,
  collecting: 6,
  departing: 7,
};

function freightRoute(s: GameState, c: Consist) {
  const f = s.freight!;
  const station = stationOf(s.network, f.stationId);
  const marker = f.stop ? undefined : stationArrival(s, c, station);
  const route = {
    ...f,
    stop:
      f.stop ??
      (marker && {
        edgeId: marker.position.edgeId,
        distance: marker.position.distance,
      }),
  };
  const collecting =
    f.pwTurnPurpose === 'collecting' ||
    ['collecting', 'departing'].includes(f.phase);
  const moves = collecting
    ? freightCollectMoves(
        s.network,
        f.outboundEdge ?? station.freightTrackIds[0],
        route,
      )
    : freightInboundMoves(s.network, route);
  const index = collecting
    ? c.offstage
      ? 0
      : freightCollectIndex[f.phase]
    : freightInboundIndex[f.phase];
  return { moves, index };
}

function freightItinerary(s: GameState, c: Consist): Itinerary | null {
  const f = s.freight!;
  if (['waiting', 'complete'].includes(f.phase)) return null;
  const held = PW_DETACHED_PHASES.includes(f.phase)
    ? [f.pwTurnTracks!.holding]
    : [];
  return {
    ...freightRoute(s, c),
    current: [...new Set([...standing(s, c), ...held])],
  };
}

function throughItinerary(
  s: GameState,
  service: ThroughServiceId,
  c: Consist,
): Itinerary {
  const t = s[service]!;
  const awaited = t.siding && overtakeAwaited(s, t) && overtaker(s, t);
  const awaits = awaited ? { awaits: { id: awaited.id, move: 2 } } : {};
  return {
    moves: throughMoves(
      s.network,
      service,
      t,
      haltsAtPlatform(s.network, service)
        ? throughPlatform(s, c, service)?.position.edgeId
        : undefined,
    ),
    index: throughIndex[t.phase],
    current: standing(s, c),
    ...awaits,
  };
}

function counterItinerary(
  s: GameState,
  c: Consist,
  edgeId: string,
  exit: import('../shared/types').Portal,
) {
  const { direction, offset } = counterPlatform(s);
  const head = consistLength(s, c) + offset;

  const distance =
    direction === 1 ? head : s.network.edges[edgeId].geometry.length - head;
  const moves = movesAlong(s.network, { edgeId, direction, distance }, [
    { stop: exitGoal(s.network, exit), stand: false },
  ]);
  return { moves, index: 0, current: standing(s, c) };
}

function scheduledItinerary(
  s: GameState,
  c: Consist,
  t: Extract<OperatingRun, { kind: 'slot' | 'manual' }>,
): Itinerary | null {
  const { phase } = t;
  if (
    !['scheduled', 'inbound', 'arriving', 'boarding', 'departing'].includes(
      phase,
    )
  )
    return null;
  const { entry, exit } = runEnds(s, t);
  if (t.kind === 'slot' && t.run.counter)
    return counterItinerary(s, c, t.run.track, exit);
  const stop = stationGoal(s, c, t);
  const moves = plannedMoves(s.network, entry, exit, [{ stop, stand: true }]);
  const index =
    phase === 'arriving'
      ? 1
      : ['boarding', 'departing'].includes(phase)
        ? 2
        : 0;
  return { moves, index, current: standing(s, c) };
}
function stationGoal(
  s: GameState,
  c: Consist,
  t: Extract<OperatingRun, { kind: 'slot' | 'manual' }>,
) {
  if (t.kind === 'manual')
    return scheduledPlatform(s.network, {
      track: t.guide.platform,
      entry: t.guide.portal,
    });
  if (operation(s, t) !== 'exchange')
    return (
      automaticPlatform(s, c, t.run) ?? scheduledPlatform(s.network, t.run)
    );
  const [edgeId, distance] = goodsGoal(s, t.run, c);
  return { edgeId, distance };
}
function serviceItinerary(s: GameState, c: Consist): Itinerary | null {
  if (c.id === s.freight?.consistId) return freightItinerary(s, c);
  const t = regularRun(s, c.id) ?? manualService(s);
  if (!t || t.consistId !== c.id) return null;
  if (t.kind !== 'dispatch') return scheduledItinerary(s, c, t);
  return t.service === 'passenger'
    ? passengerItinerary(s, c)
    : throughItinerary(s, t.service, c);
}

export function itinerary(s: GameState, c: Consist): Itinerary | null {
  const t = serviceItinerary(s, c);
  return t && { ...t, id: c.id };
}

function standOf(t: Itinerary, i: number) {
  if (i === t.index) return t.current;
  return i === 0 ? [] : t.moves[i - 1].stand;
}

function blocked(t: Itinerary, i: number, other: string[]) {
  return t.moves[i].passes.filter((edge) => other.includes(edge));
}

function othersStand(all: Itinerary[], state: number[], k: number) {
  return all.flatMap((t, i) => (i === k ? [] : standOf(t, state[i])));
}

function awaitedDone(all: Itinerary[], state: number[], k: number) {
  const awaits = all[k].awaits;
  if (!awaits || state[k] !== awaits.move) return true;
  const j = all.findIndex((t) => t.id === awaits.id);
  return j < 0 || state[j] === all[j].moves.length;
}

function successors(all: Itinerary[], state: number[]) {
  const next: number[][] = [];
  all.forEach((t, k) => {
    if (
      state[k] < t.moves.length &&
      awaitedDone(all, state, k) &&
      !blocked(t, state[k], othersStand(all, state, k)).length
    )
      next.push(state.map((v, i) => (i === k ? v + 1 : v)));
  });
  return next;
}

function remaining(t: Itinerary, i: number) {
  return t.moves.slice(i).flatMap((m) => m.passes);
}

function sharedEdges(a: Itinerary, b: Itinerary) {
  return [
    ...new Set([
      ...remaining(a, a.index).filter((e) => b.current.includes(e)),
      ...remaining(b, b.index).filter((e) => a.current.includes(e)),
    ]),
  ];
}

export function completableAll(all: Itinerary[]) {
  const seen = new Set<string>();
  const stack = [all.map((t) => t.index)];
  while (stack.length) {
    const state = stack.pop()!;
    if (state.every((v, i) => v === all[i].moves.length)) return true;
    const key = state.join(':');
    if (seen.has(key)) continue;
    seen.add(key);
    stack.push(...successors(all, state));
  }
  return false;
}

export function completable(a: Itinerary, b: Itinerary) {
  return completableAll([a, b]);
}

export function deadlockRisk(a: Itinerary, b: Itinerary): string[] | null {
  return completable(a, b) ? null : sharedEdges(a, b);
}

function notStarted(t: Itinerary) {
  const stand = standOf(t, t.index);
  return t.index < t.moves.length && t.current.every((e) => stand.includes(e));
}

function afterMove(t: Itinerary): Itinerary {
  return { ...t, index: t.index + 1, current: t.moves[t.index].stand };
}

function activeItineraries(s: GameState, c: Consist, own: Itinerary) {
  const active = s.consists
    .filter((other) => other.id !== c.id && !other.offstage)
    .map((other) => ({ other, theirs: itinerary(s, other) }))
    .filter((o): o is { other: Consist; theirs: Itinerary } => !!o.theirs);
  const awaited = [own, ...active.map((o) => o.theirs)].map(
    (t) => t.awaits?.id,
  );
  for (const other of s.consists) {
    if (!other.offstage || other.id === c.id || !awaited.includes(other.id))
      continue;
    const theirs = itinerary(s, other);
    if (theirs) active.push({ other, theirs });
  }
  return active;
}

function conflictFrom(s: GameState, c: Consist, state: Itinerary) {
  const others = activeItineraries(s, c, state);
  if (completableAll([state, ...others.map((o) => o.theirs)])) return null;
  const paired = others.map((o) => ({
    other: o.other,
    edges: deadlockRisk(state, o.theirs) ?? sharedEdges(state, o.theirs),
  }));
  return paired.find((o) => o.edges.length) ?? paired[0] ?? null;
}

export function moveConflict(s: GameState, c: Consist, own = itinerary(s, c)) {
  if (!own || !notStarted(own)) return null;
  return conflictFrom(s, c, afterMove(own));
}

export function entryConflict(s: GameState, newcomer: Consist) {
  const own = itinerary(s, newcomer);
  if (!own) return null;
  const entry = own.moves[0].passes[0];
  return conflictFrom(s, newcomer, { ...own, index: 0, current: [entry] });
}

function meetingStop(s: GameState, c: Consist) {
  const trip = regularRun(s, c.id);
  if (!trip || operation(s, trip) !== 'stop' || !c.vehicleIds.length) return;
  const path = itinerary(s, c);
  const track = path?.moves[1]?.stand[0];
  if (!path || !track || !stationTrackFree(s, c, track)) return;
  const stop =
    trip.kind === 'slot'
      ? (automaticPlatform(s, c, trip.run) ??
        scheduledPlatform(s.network, trip.run))
      : availablePlatform(s, c, trip.service, trip.run.direction)?.position;
  if (!stop || stop.edgeId !== track || !markerFits(s, c, stop)) return;
  return { ...path, current: path.moves[0].stand, index: 1, track };
}

function finalCrossing(s: GameState, c: Consist, other: Consist) {
  const trip = regularRun(s, c.id);
  if (!trip || trip.kind !== 'dispatch' || !inServiceHours(trip.run.nextDue))
    return;
  if (inServiceHours(trip.run.nextDue + trip.run.interval)) return;
  const pass = regularRun(s, other.id);
  if (!pass || operation(s, pass) !== 'pass') return;
  const path = itinerary(s, other);
  if (!path || path.index !== 0 || path.moves.length !== 2) return;
  return { ...path, current: path.moves[0].stand, index: 1 };
}

export function canMeetAtStation(s: GameState, c: Consist, other: Consist) {
  if (s.interlockingMode !== 'automatic') return false;
  const first = meetingStop(s, c);
  const second = meetingStop(s, other);
  if (!first && !second) return false;
  const a = first ?? finalCrossing(s, other, c);
  const b = second ?? finalCrossing(s, c, other);
  if (!a || !b) return false;
  if (first && second && first.track === second.track) return false;
  if (first && !second && b.moves[1].passes.includes(first.track)) return false;
  if (second && !first && a.moves[1].passes.includes(second.track))
    return false;
  const active = activeItineraries(s, c, a).filter(
    (t) => t.other.id !== other.id,
  );
  return completableAll([a, b, ...active.map((t) => t.theirs)]);
}
