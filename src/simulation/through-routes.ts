import { buildStations } from './world-stations';
import { platformTracks } from './train-goals';
import type {
  GameState,
  Network,
  ThroughServiceId,
  ThroughTraffic,
} from '../shared/types';
import { serviceEntry, serviceExit } from './service-portals';
import {
  platformStop,
  homeStop as stationHomeStop,
  sidingStop as stationSidingStop,
} from './station-stops';
import { cachedMoves } from './station-moves';
import { movesAlong, portalStart } from './station-routes';
import { neighbourOf } from './neighbours';
import { exitGoal as portalExitGoal, portalById, travelOf } from './portals';
import { homeSignalOf } from './line-blocks';
import { SIGNAL_STOP_DISTANCE } from './stop-distance';

export type { Move } from './station-routes';
type Direction = ThroughTraffic['direction'];

export const OVERTAKING_TRACKS = buildStations()[0].freightTrackIds;

type Service = ThroughServiceId;

export function entrySide(network: Network, service: Service, d: Direction) {
  return serviceEntry(network, service, travelOf(d)).id;
}

export function exitSide(network: Network, service: Service, d: Direction) {
  return serviceExit(network, service, travelOf(d)).id;
}

export function homeSignalId(network: Network, service: Service, d: Direction) {
  return homeSignalOf(network, serviceEntry(network, service, travelOf(d)));
}

export function throughMoves(
  network: Network,
  service: Service,
  t: Pick<ThroughTraffic, 'direction' | 'siding'>,
  platform?: string,
) {
  const key = JSON.stringify([service, t.direction, t.siding, platform]);
  return cachedMoves(network, key, () => {
    const travel = travelOf(t.direction);
    const entry = serviceEntry(network, service, travel),
      exit = serviceExit(network, service, travel);
    return movesAlong(network, portalStart(entry), [
      { stop: stationHomeStop(network, entry), stand: true },
      ...middleStops(network, service, t, platform),
      { stop: portalExitGoal(network, exit), stand: false },
    ]);
  });
}

function middleStops(
  network: Network,
  service: Service,
  t: Pick<ThroughTraffic, 'direction' | 'siding'>,
  platform?: string,
) {
  if (haltsAtPlatform(service))
    return [{ stop: haltStop(network, t.direction, platform), stand: true }];
  if (!t.siding) return [];
  const travel = t.direction === 'westbound' ? -1 : 1;
  return [{ stop: stationSidingStop(network, t.siding, travel), stand: true }];
}

export const throughIndex: Record<ThroughTraffic['phase'], number> = {
  scheduled: 0,
  approaching: 0,
  atSignal: 1,
  passing: 1,
  entering: 1,
  overtaking: 2,
  leaving: 2,
  arriving: 1,
  boarding: 2,
  departing: 2,
};

export const HALT_TRACK = buildStations()[0].trackIds[1];
export const haltsAtPlatform = (service: Service) => service === 'express';

export function haltStop(network: Network, d: Direction, edgeId?: string) {
  const dir = d === 'westbound' ? -1 : 1;
  const tracks = platformTracks(network, dir);
  return platformStop(network, dir, edgeId ?? tracks[1] ?? tracks[0]);
}

export function sidingStop(s: GameState, siding: string, direction: Direction) {
  const travel = direction === 'westbound' ? -1 : 1;
  return stationSidingStop(s.network, siding, travel).distance;
}

export function exitGoal(s: GameState, service: Service, d: Direction) {
  return portalExitGoal(
    s.network,
    serviceExit(s.network, service, travelOf(d)),
  );
}

export function throughDestination(
  s: GameState,
  service: Service,
  t: ThroughTraffic,
) {
  const portal = portalById(
    s.network,
    exitSide(s.network, service, t.direction),
  );
  return neighbourOf(s.network, portal.lineId).name;
}

export function throughHomeStop(
  s: GameState,
  service: Service,
  t: ThroughTraffic,
) {
  const signal = s.network.signals.find(
    (sig) => sig.id === homeSignalId(s.network, service, t.direction),
  )!;
  return {
    edgeId: signal.position.edgeId,
    distance:
      signal.position.distance -
      signal.position.direction * SIGNAL_STOP_DISTANCE,
  };
}
