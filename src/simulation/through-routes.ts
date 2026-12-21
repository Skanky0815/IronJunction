import { platformHalt } from './run-plan';
import { platformTracks } from './train-goals';
import type {
  GameState,
  Network,
  ThroughServiceId,
  ThroughTraffic,
} from '../shared/types';
import { serviceEntry, serviceExit } from './service-portals';
import { platformStop, sidingStop as stationSidingStop } from './station-stops';
import { plannedMoves } from './station-moves';

import { neighbourOf } from './neighbours';
import { exitGoal as portalExitGoal, portalById, travelOf } from './portals';
import { homeSignalOf } from './line-blocks';
import { SIGNAL_STOP_DISTANCE } from './stop-distance';

export type { Move } from './station-routes';
type Direction = ThroughTraffic['direction'];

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
  const travel = travelOf(t.direction);
  return plannedMoves(
    network,
    serviceEntry(network, service, travel),
    serviceExit(network, service, travel),
    middleStops(network, service, t, platform),
  );
}

function middleStops(
  network: Network,
  service: Service,
  t: Pick<ThroughTraffic, 'direction' | 'siding'>,
  platform?: string,
) {
  if (haltsAtPlatform(network, service))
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

export const haltsAtPlatform = platformHalt;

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
