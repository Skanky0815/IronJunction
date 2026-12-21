import type { Consist, GameState } from '../shared/types';
import { regularRun } from './operating-runs';
import { itinerary } from './station-conflicts';
import { occupancy } from './track';
import { trainName } from './neighbours';
import { chooseSiding } from './overtaking';
import { throughMoves } from './through-routes';

type Trip = NonNullable<ReturnType<typeof regularRun>>;

function approach(s: GameState, c: Consist) {
  return itinerary(s, c)
    ?.moves.slice(0, 2)
    .flatMap((m) => m.passes);
}

function parkedOn(s: GameState, c: Consist, edges: string[]) {
  const standing = new Set(
    s.consists
      .filter(
        (other) =>
          other.id !== c.id &&
          !other.offstage &&
          !other.speed &&
          !other.target &&
          !other.journey &&
          !regularRun(s, other.id) &&
          other.id !== s.freight?.consistId,
      )
      .map((other) => other.id),
  );
  return occupancy(s).find(
    (o) => standing.has(o.consistId) && edges.includes(o.edgeId),
  );
}

function refuge(s: GameState, c: Consist, trip: Trip) {
  if (trip.kind !== 'dispatch' || trip.service === 'passenger') return null;
  const { service, run } = trip;
  return chooseSiding(s, c, service, (siding) => {
    const moves = throughMoves(s.network, service, {
      direction: run.direction,
      siding,
    });
    return !parkedOn(
      s,
      c,
      moves.slice(0, 2).flatMap((m) => m.passes),
    );
  });
}

export function approachHold(s: GameState, c: Consist) {
  if (s.interlockingMode !== 'automatic') return null;
  const trip = regularRun(s, c.id);
  if (!trip) return null;
  const edges = approach(s, c);
  if (!edges) return 'Kein Fahrweg zum vorgesehenen Bahnhofsgleis.';
  const blocked = parkedOn(s, c, edges);
  if (!blocked || refuge(s, c, trip)) return null;
  const edge = s.network.edges[blocked.edgeId];
  return `${edge.name} belegt durch ${trainName(s, blocked.consistId)}.`;
}
