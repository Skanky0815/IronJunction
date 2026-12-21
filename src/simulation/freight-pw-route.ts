import { freightInboundDirection, freightOrigin } from './freight-direction';
import type {
  Consist,
  GameState,
  Network,
  FreightTraffic,
} from '../shared/types';
import {
  stationHalt,
  stationOf,
  stationTrackFree,
  fitsStationTrack,
} from './station-arrival';
import { serviceExit, serviceEntry } from './service-portals';
import { exitGoal } from './portals';
import { portalStart } from './station-routes';
import { routeTo, consistLength } from './track';

export type PwRoute = Pick<FreightTraffic, 'stationId' | 'pwTurnTracks'>;

export function pwTurnStop(
  network: Network,
  f: PwRoute,
  track: 'holding' | 'bypass',
  end: 'west' | 'east' = 'east',
) {
  const edgeId = f.pwTurnTracks![track];
  const goal = exitGoal(network, serviceExit(network, 'freight', end));
  const marker = network.stopMarkers.find(
    (m) =>
      m.kind === 'stop' &&
      m.position.edgeId === edgeId &&
      !!routeTo(network, m.position, goal.edgeId, goal.distance, true),
  );
  if (!marker) throw Error('Kein durchgehender Umfahrweg im Bahnhof.');
  return {
    ...stationHalt(network, edgeId, marker.position.direction),
    direction: marker.position.direction,
  };
}

function freightOriginStart(s: GameState) {
  return portalStart(
    serviceEntry(
      s.network,
      'freight',
      freightInboundDirection(s.network, freightOrigin(s)),
    ),
  );
}

function turnCandidate(s: GameState, c: Consist, edgeId: string) {
  const marker = s.network.stopMarkers.find(
    (m) => m.kind === 'stop' && m.position.edgeId === edgeId,
  );
  if (!marker || s.network.edges[edgeId].geometry.length < consistLength(s, c))
    return [];
  const start = freightOriginStart(s);
  const route = routeTo(
    s.network,
    start,
    edgeId,
    marker.position.distance,
    true,
  );
  const station = stationOf(s.network, s.freight!.stationId);
  return route
    ? [
        {
          edgeId,
          distance: route.distance,
          freight: station.freightTrackIds.includes(edgeId),
        },
      ]
    : [];
}

function turnCandidates(
  s: GameState,
  c: Consist,
  preferred?: string,
  free = true,
) {
  const station = stationOf(s.network, s.freight!.stationId);
  return station.trackIds
    .filter(
      (edge) =>
        !free ||
        stationTrackFree(
          s,
          c,
          edge,
          s.interlockingMode === 'manual' && edge === preferred,
        ),
    )
    .flatMap((edgeId) => turnCandidate(s, c, edgeId))
    .sort(
      (a, b) =>
        Number(a.freight) - Number(b.freight) || a.distance - b.distance,
    );
}

export function preparePwTurn(s: GameState, c: Consist, preferred?: string) {
  const f = s.freight!;
  if (f.pwTurnTracks && (!preferred || f.pwTurnTracks.holding === preferred))
    return true;
  const tracks = turnCandidates(s, c, preferred);
  const ways = turnCandidates(s, c, preferred, false);
  for (const holding of tracks)
    for (const bypass of ways) {
      if (
        holding.edgeId === bypass.edgeId ||
        (preferred && holding.edgeId !== preferred)
      )
        continue;
      const proposed = {
        ...f,
        pwTurnTracks: { holding: holding.edgeId, bypass: bypass.edgeId },
      };
      try {
        if (!validTurn(s, c, proposed)) continue;
        f.pwTurnTracks = proposed.pwTurnTracks;
        return true;
      } catch {
        continue;
      }
    }
  return false;
}

function turnExitRoute(network: Network, f: PwRoute, end: 'west' | 'east') {
  const stop = pwTurnStop(network, f, 'holding', end);
  const goal = exitGoal(network, serviceExit(network, 'freight', end));
  return [1, -1].flatMap(
    (direction) =>
      routeTo(
        network,
        { ...stop, direction: direction as 1 | -1 },
        goal.edgeId,
        goal.distance,
        true,
      ) ?? [],
  )[0];
}

export function pwHeadSignal(
  network: Network,
  f: PwRoute,
  end: 'west' | 'east',
) {
  const station = stationOf(network, f.stationId);
  for (const leg of turnExitRoute(network, f, end)?.legs ?? []) {
    if (station.trackIds.includes(leg.edgeId)) continue;
    const signal = network.signals
      .filter(
        (sig) =>
          sig.kind === 'ground' &&
          sig.position.edgeId === leg.edgeId &&
          sig.position.direction === -leg.direction,
      )
      .sort(
        (a, b) => (a.position.distance - b.position.distance) * leg.direction,
      )[0];
    if (signal) return signal.id;
  }
  throw Error('Kein Rangiersignal zum Freifahren des Bahnhofskopfs.');
}

function validTurn(s: GameState, c: Consist, proposed: PwRoute) {
  for (const track of ['holding', 'bypass'] as const)
    for (const end of ['west', 'east'] as const) {
      const stop = pwTurnStop(s.network, proposed, track, end);
      if (
        !fitsStationTrack(
          s.network,
          stop.edgeId,
          stop.distance,
          stop.distance - stop.direction * consistLength(s, c),
        )
      )
        return false;
      pwHeadSignal(s.network, proposed, end);
    }
  return true;
}

export function followSetBypass(s: GameState, c: Consist, edgeId: string) {
  const f = s.freight!;
  const turn = f.pwTurnTracks;
  if (!turn || edgeId === turn.bypass || edgeId === turn.holding) return false;
  if (!stationOf(s.network, f.stationId).trackIds.includes(edgeId))
    return false;
  const proposed = { ...f, pwTurnTracks: { ...turn, bypass: edgeId } };
  try {
    if (!validTurn(s, c, proposed)) return false;
  } catch {
    return false;
  }
  f.pwTurnTracks = proposed.pwTurnTracks;
  return true;
}
