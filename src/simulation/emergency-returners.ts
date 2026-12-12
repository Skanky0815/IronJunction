import { signalName } from '../shared/signal-labels';
import type {
  Consist,
  GameState,
  Leg,
  StopMarker,
  TrackPosition,
  TransferTrip,
} from '../shared/types';
import { homeSignalOf } from './line-blocks';
import { offstageAt, portalById } from './portals';
import {
  fitsStationTrack,
  stationOf,
  stationTrackFree,
} from './station-arrival';
import { SIGNAL_STOP_DISTANCE } from './stop-distance';
import { consistLength, locate, occupancy, routeTo } from './track';

type Placement = { path: Leg[]; head: number };

const RETURNING = ['returning', 'entering'];

function clear(s: GameState, c: Consist, p: Placement) {
  const before = { path: c.path, head: c.head, offstage: c.offstage };
  Object.assign(c, p);
  delete c.offstage;
  const mine = occupancy(s).filter((o) => o.consistId === c.id);
  const free = !occupancy(s).some(
    (o) =>
      o.consistId !== c.id &&
      mine.some(
        (m) =>
          m.edgeId === o.edgeId &&
          m.high > o.low + 1e-6 &&
          o.high > m.low + 1e-6,
      ),
  );
  Object.assign(c, before);
  if (!before.offstage) delete c.offstage;
  return free;
}

function homeStop(s: GameState, trip: TransferTrip, c: Consist) {
  const portal = portalById(s.network, trip.portalId);
  const signalId = homeSignalOf(s.network, portal);
  const signal = s.network.signals.find((x) => x.id === signalId)!;
  const { edgeId, direction } = signal.position;
  const distance = signal.position.distance - direction * SIGNAL_STOP_DISTANCE;
  const start = offstageAt(portal);
  const route = routeTo(
    s.network,
    locate(s.network, start.path, start.head),
    edgeId,
    distance,
  );
  if (!route) return null;
  const head = start.head + route.distance;
  if (head - consistLength(s, c) < 0) return null;
  return { signalId, placement: { path: route.legs, head } };
}

function trackCandidate(
  s: GameState,
  front: TrackPosition,
  length: number,
  m: StopMarker,
) {
  const { edgeId, distance, direction } = m.position;
  const tail = distance - direction * length;
  if (!fitsStationTrack(s.network, edgeId, distance, tail)) return [];
  const route = routeTo(s.network, front, edgeId, distance, true);
  if (route?.legs.at(-1)?.direction !== direction) return [];
  const edge = s.network.edges[edgeId].geometry.length;
  const head = direction === 1 ? distance : edge - distance;
  return [{ route: route.distance, path: [{ edgeId, direction }], head }];
}

function trackPlacement(
  s: GameState,
  c: Consist,
  from: Placement,
): Placement | null {
  const front = locate(s.network, from.path, from.head);
  const length = consistLength(s, c);
  const tracks = stationOf(s.network).freightTrackIds.filter((edgeId) =>
    stationTrackFree(s, c, edgeId),
  );
  return (
    s.network.stopMarkers
      .filter((m) => m.kind === 'stop' && tracks.includes(m.position.edgeId))
      .flatMap((m) => trackCandidate(s, front, length, m))
      .sort((a, b) => a.route - b.route)
      .find((p) => clear(s, c, p)) ?? null
  );
}

function place(s: GameState, c: Consist, p: Placement, status: string) {
  Object.assign(c, p);
  delete c.offstage;
  delete c.plan;
  c.target = null;
  c.speed = 0;
  c.acceleration = 0;
  c.stopReason = 'destination';
  c.movementMode = 'train';
  c.status = status;
  for (const id of c.vehicleIds)
    if (s.vehicles[id].kind === 'locomotive') s.vehicles[id].facing = 1;
}

function sendBack(trip: TransferTrip, c: Consist, s: GameState) {
  Object.assign(
    c,
    offstageAt(portalById(s.network, trip.portalId), consistLength(s, c)),
  );
  c.target = null;
  c.speed = 0;
  trip.phase = 'returning';
  trip.returnAt = s.time;
}

function placeReturner(s: GameState, trip: TransferTrip, c: Consist) {
  trip.waitReason = '';
  const home = homeStop(s, trip, c);
  const track = home && trackPlacement(s, c, home.placement);
  if (track) place(s, c, track, 'Fährt auf Übergabegleis');
  else if (home && clear(s, c, home.placement))
    place(
      s,
      c,
      home.placement,
      `Wartet vor Signal ${signalName(s.network, home.signalId)}`,
    );
  else return sendBack(trip, c, s);
  trip.phase = 'entering';
}

export function returnersOnLine(s: GameState) {
  return s.transfers.trips.filter((t) => RETURNING.includes(t.phase));
}

export function placeReturners(s: GameState, trips: TransferTrip[]) {
  for (const trip of trips) {
    const c = s.consists.find((x) => x.id === trip.consistId);
    if (c) placeReturner(s, trip, c);
  }
}
