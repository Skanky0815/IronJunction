import {
  afterStart,
  at,
  back,
  beforeEnd,
  fromEnd,
  signal,
} from '../signal-kit';
import { X } from './layout';
import { NODES } from './tracks';
import type { Network, Signal, TrackPosition } from '../../shared/types';

const TOE = 10;
export const COVER = 100;
const LIMIT_RUN = 100;
const PORTAL_REACH = 7;
export const EAST_LIMIT = X.roadBridge + PORTAL_REACH;

function covering(
  id: string,
  name: string,
  position: TrackPosition,
  box: string,
  arms: 1 | 2,
) {
  return signal(id, name, 'semaphore', position, box, { arms });
}

function distant(main: string, position: TrackPosition, box: string) {
  const name = `Vorsignal der Einfahrt ${main}`;
  const id = `V${main.toLowerCase()}`;
  return signal(id, name, 'distant', position, box, { distantFor: main });
}

function pullOut(
  id: string,
  name: string,
  position: TrackPosition,
  box: string,
) {
  const extras = { shuntOnly: true };
  return signal(id, `${name} · Rangieren`, 'ground', position, box, extras);
}

function coveringSignals(n: Network): Signal[] {
  const ahead = (edgeId: string) => fromEnd(n, edgeId, COVER);
  return [
    covering('D4', 'Abzweig Ost · Gleis P2', ahead('p2o4'), 'Ao', 1),
    covering('D5', 'Abzweig Ost · Güterrampe', ahead('ga'), 'Ao', 2),
    covering('D3', 'Abzweig Ost · Rampe von P2', ahead('p5'), 'Ao', 2),
    covering('D1', 'Abzweig West · Güterunterführung', ahead('gx'), 'Aw', 2),
    covering('D2', 'Abzweig West · Gleis P1', at('p1wk', COVER, -1), 'Aw', 1),
  ];
}

function freightDistants(n: Network): Signal[] {
  const f = afterStart(n, 'gw').distance + TOE;
  const h = beforeEnd(n, 'ga').distance;
  const g = beforeEnd(n, 'gu').distance - TOE;
  return [
    distant('F', at('gw', f, 1), 'Gw'),
    distant('H', at('ga', h, -1), 'Go'),
    distant('G', at('gu', g, -1), 'Go'),
  ];
}

export const WEST_ENTRY = at('p2wk', 225, 1);

function stationEntries(): Signal[] {
  const x = EAST_LIMIT + LIMIT_RUN;
  const ramp = x - NODES.branchDescent.x;
  const entry = (
    id: string,
    name: string,
    position: TrackPosition,
    box: string,
  ) => signal(id, name, 'semaphore', position, box, { arms: 2 });
  return [
    entry('E', 'Einfahrt West · Gleis P2', WEST_ENTRY, 'Ww'),
    entry('J', 'Einfahrt Ost · Gleis P1', at('p1o2', x - NODES.w2.x, -1), 'Wo'),
    entry('K', 'Einfahrt Ost · Gleis P2', at('p2o4', ramp, -1), 'Wo'),
    entry('L', 'Einfahrt Ost · Rampe Falkenried', at('p5', ramp, -1), 'Wo'),
  ];
}

function entryDistants(n: Network): Signal[] {
  const west = afterStart(n, 'p2wk').distance + TOE;
  const inward = (edgeId: string) =>
    at(edgeId, beforeEnd(n, edgeId).distance, -1);
  return [
    distant('E', at('p2wk', west, 1), 'Ww'),
    distant('J', inward('p1o2'), 'Wo'),
    distant('K', inward('p2o4'), 'Wo'),
    distant('L', inward('p5'), 'Wo'),
  ];
}

function throatSignals(n: Network): Signal[] {
  const w1 = at('p1wk', n.edges.p1wk.geometry.length - TOE, 1);
  return [
    pullOut('SpW1', 'Westkopf P1', w1, 'Ww'),
    pullOut('SpW2', 'Westkopf P2', beforeEnd(n, 'p2wk'), 'Ww'),
    pullOut('SpO1', 'Ostkopf P1', afterStart(n, 'p1o2'), 'Wo'),
    pullOut('SpO2', 'Ostkopf P2', at('p2o2', TOE, -1), 'Wo'),
  ];
}

export const freightEntries = (n: Network) => ({
  F: fromEnd(n, 'gw', COVER),
  G: at('gu', 40, -1),
  H: at('ga', 60, -1),
});

function rampSignals(n: Network): Signal[] {
  const { F, G, H } = freightEntries(n);
  const f = back(F, 5);
  const h = back(H, 5);
  const g = back(G, 5);
  return [
    pullOut('SpF', 'Einfahrt West', f, 'Gw'),
    pullOut('SpWest', 'Ausfahrt West', at('gx', TOE, -1), 'Gw'),
    pullOut('SpH', 'Ausfahrt Ost', h, 'Go'),
    pullOut('SpG', 'Einfahrt Ost', g, 'Go'),
  ];
}

export function junctionSignals(n: Network): Signal[] {
  return [
    ...coveringSignals(n),
    ...freightDistants(n),
    ...stationEntries(),
    ...entryDistants(n),
    ...throatSignals(n),
    ...rampSignals(n),
  ];
}
