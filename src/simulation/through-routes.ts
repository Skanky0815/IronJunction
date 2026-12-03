import type {
  GameState,
  Network,
  ThroughServiceId,
  ThroughTraffic,
} from '../shared/types';
import { serviceEntry, serviceExit } from './service-portals';
import { neighbourOf } from './neighbours';
import {
  exitGoal as portalExitGoal,
  exitPortal,
  portalById,
  travelOf,
} from './portals';
import { homeEdgeOf, homeSignalOf, lineEdgesFrom } from './line-blocks';
import { SIGNAL_STOP_DISTANCE } from './stop-distance';

export type Move = { passes: string[]; stand: string[] };
type Direction = ThroughTraffic['direction'];

export const OVERTAKING_TRACKS = ['g2', 'g3', 'g4'];

type Service = ThroughServiceId;

export function entrySide(network: Network, service: Service, d: Direction) {
  return serviceEntry(network, service, travelOf(d)).id;
}

export function exitSide(network: Network, service: Service, d: Direction) {
  return serviceExit(network, service, travelOf(d)).id;
}

export function homeSignalId(network: Network, service: Service, d: Direction) {
  return homeSignalOf(serviceEntry(network, service, travelOf(d)));
}

type Lines = {
  east: string[];
  west: string[];
  eastHead: string[];
  westHead: string[];
};

export function stationLines(network: Network): Lines {
  const east = exitPortal(network, 'east'),
    west = exitPortal(network, 'west');
  return {
    east: lineEdgesFrom(east),
    west: lineEdgesFrom(west),
    eastHead: [homeEdgeOf(network, east), 'ef', 'de'],
    westHead: ['west', ...lineEdgesFrom(west)],
  };
}

function harpEast(siding: string) {
  return siding === 'g2' ? ['cd2'] : ['cd2', 'cd'];
}

function harpWest(siding: string) {
  return siding === 'g2' ? ['ab'] : ['ab', 'ab2'];
}

function westbound(l: Lines, siding: string | null): Move[] {
  const first = { passes: l.east, stand: [l.eastHead[0]] };
  if (!siding)
    return [first, { passes: [...l.eastHead, 'g1', ...l.westHead], stand: [] }];
  return [
    first,
    { passes: [...l.eastHead, ...harpEast(siding), siding], stand: [siding] },
    { passes: [siding, ...harpWest(siding), ...l.westHead], stand: [] },
  ];
}

function eastbound(l: Lines, siding: string | null): Move[] {
  const first = { passes: l.west, stand: l.west };
  if (!siding)
    return [
      first,
      { passes: [...l.westHead, 'g1', ...l.eastHead, ...l.east], stand: [] },
    ];
  return [
    first,
    { passes: [...l.westHead, ...harpWest(siding), siding], stand: [siding] },
    {
      passes: [siding, ...harpEast(siding), ...l.eastHead, ...l.east],
      stand: [],
    },
  ];
}

export function throughMoves(
  network: Network,
  t: Pick<ThroughTraffic, 'direction' | 'siding'>,
) {
  const lines = stationLines(network);
  return t.direction === 'westbound'
    ? westbound(lines, t.siding)
    : eastbound(lines, t.siding);
}

export const throughIndex: Record<ThroughTraffic['phase'], number> = {
  scheduled: 0,
  approaching: 0,
  atSignal: 1,
  passing: 1,
  entering: 1,
  overtaking: 2,
  leaving: 2,
};

export function sidingStop(s: GameState, siding: string, direction: Direction) {
  const travel = direction === 'westbound' ? -1 : 1;
  const signal = s.network.signals.find(
    (sig) =>
      sig.kind === 'ground' &&
      sig.position.edgeId === siding &&
      sig.position.direction === travel,
  )!;
  return signal.position.distance - travel * SIGNAL_STOP_DISTANCE;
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
