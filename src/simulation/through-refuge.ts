import type {
  Consist,
  GameState,
  ThroughServiceId,
  ThroughTraffic,
} from '../shared/types';
import { decideSiding, sidingConnected, sidingFits } from './overtaking';
import { itinerary, moveConflict } from './station-conflicts';
import type { Itinerary } from './station-conflicts';
import { needsFreightTrack, stationOf } from './station-arrival';
import { automaticDispatch } from './dispatcher';
import { consistLength, occupancy } from './track';
import { haltsAtPlatform, throughMoves } from './through-routes';

const BEFORE_ENTRY = ['approaching', 'atSignal'];

export function mergedEntry(own: Itinerary): Itinerary {
  const [first, second, ...rest] = own.moves;
  const merged = {
    passes: [...first.passes, ...second.passes],
    stand: second.stand,
  };
  return { ...own, moves: [merged, ...rest], index: 0 };
}

function foreignEdges(s: GameState, c: Consist) {
  const reserved = [
    ...s.reservations,
    ...s.preparedRoutes.map((p) => p.reservation),
  ].filter((r) => r.consistId !== c.id);
  return new Set([
    ...reserved.flatMap((r) => r.sections.map((x) => x.edgeId)),
    ...occupancy(s)
      .filter((o) => o.consistId !== c.id)
      .map((o) => o.edgeId),
    ...(s.freight?.outboundEdge ? [s.freight.outboundEdge] : []),
  ]);
}

function entryPasses(
  s: GameState,
  service: ThroughServiceId,
  t: ThroughTraffic,
  siding: string | null,
) {
  const [first, second] = throughMoves(s.network, service, {
    direction: t.direction,
    siding,
  });
  return t.phase === 'atSignal'
    ? second.passes
    : [...first.passes, ...second.passes];
}

function conflictFree(
  s: GameState,
  c: Consist,
  t: ThroughTraffic,
  siding: string | null,
) {
  const previous = t.siding;
  t.siding = siding;
  const own = itinerary(s, c)!;
  const free = !moveConflict(
    s,
    c,
    t.phase === 'approaching' ? mergedEntry(own) : own,
  );
  t.siding = previous;
  return free;
}

function usable(run: Refuge, siding: string | null, edges: string[]) {
  const { s, service, t, c, foreign } = run;
  const passes = entryPasses(s, service, t, siding);
  return (
    !passes.some((e) => edges.includes(e) && foreign.has(e)) &&
    conflictFree(s, c, t, siding)
  );
}

type Refuge = {
  s: GameState;
  service: ThroughServiceId;
  t: ThroughTraffic;
  c: Consist;
  foreign: Set<string>;
};

function refugeSiding(run: Refuge, previous: string | null) {
  const { s, service, t, c } = run;
  if (s.interlockingMode !== 'automatic' || haltsAtPlatform(service))
    return null;
  if (!BEFORE_ENTRY.includes(t.phase)) return null;
  const station = stationOf(s.network).trackIds;
  if (!previous && usable(run, null, station)) return null;
  const length = consistLength(s, c);
  const tracks = stationOf(s.network).freightTrackIds;
  const candidates = previous ? [previous, ...tracks] : tracks;
  return (
    candidates.find(
      (id) =>
        sidingFits(s, id, length) &&
        !needsFreightTrack(s, id) &&
        sidingConnected(s, service, t, id) &&
        usable(run, id, entryPasses(s, service, t, id)),
    ) ?? null
  );
}

export function chooseThroughSiding(
  s: GameState,
  service: ThroughServiceId,
  t: ThroughTraffic,
  c: Consist,
) {
  if (!automaticDispatch(s)) return;
  const previous = t.awaitService === null ? t.siding : null;
  decideSiding(s, service, t, c);
  if (t.siding !== null) return;
  const run = { s, service, t, c, foreign: foreignEdges(s, c) };
  t.siding = refugeSiding(run, previous);
}
