import { afterStart, at, beforeEnd, build, fromEnd } from '../signal-kit';
import { COVER, freightEntries } from './junction-signals';
import type { Network, Signal, StopMarker } from '../../shared/types';

const GROUP = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'];
const LADDER_CLEAR = 25;
const LIMIT_GAP = 30;
const GROUP_GAP = 40;
const STREET_GAP = 43;

function entrySignals(n: Network): Signal[] {
  const { F, G, H } = freightEntries(n);
  return build([
    ['F', 'Einfahrt Güterbahnhof West', 'semaphore', F, 'Gw', { arms: 2 }],
    [
      'H',
      'Einfahrt Güterbahnhof Hauptstrecke',
      'semaphore',
      H,
      'Go',
      { arms: 2 },
    ],
    ['G', 'Einfahrt Güterbahnhof Ost', 'semaphore', G, 'Go', { arms: 2 }],
  ]);
}

function groupExits(n: Network): Signal[] {
  const south = { groupEdges: GROUP.slice(0, 4), arms: 2 as const };
  const north = { groupEdges: GROUP.slice(4), arms: 2 as const };
  const r = at('g1w', n.edges.g1w.geometry.length / 2, -1),
    rn = at('gnwl', GROUP_GAP, -1);
  const s = fromEnd(n, 'g1o', STREET_GAP),
    sn = fromEnd(n, 'gnel', STREET_GAP);
  return build([
    ['R', 'Gruppenausfahrt West · G1–G4', 'semaphore', r, 'Gw', south],
    ['Rn', 'Gruppenausfahrt West · G5–G6', 'semaphore', rn, 'Gw', north],
    ['S', 'Gruppenausfahrt Ost · G1–G4', 'semaphore', s, 'Go', south],
    ['Sn', 'Gruppenausfahrt Ost · G5–G6', 'semaphore', sn, 'Go', north],
  ]);
}

function trackEnds(n: Network, edgeId: string) {
  const { geometry } = n.edges[edgeId];
  if (edgeId === 'g1' || edgeId === 'g5')
    return [afterStart(n, edgeId), beforeEnd(n, edgeId)];
  return [
    at(edgeId, LADDER_CLEAR, -1),
    at(edgeId, geometry.length - LADDER_CLEAR, 1),
  ];
}

function trackSignals(n: Network): Signal[] {
  return GROUP.flatMap((edgeId, i) => {
    const [west, east] = trackEnds(n, edgeId),
      track = `G${i + 1}`;
    return build([
      [`Sp${track}w`, `Gleis ${track} · West`, 'ground', west, 'Gw'],
      [`Sp${track}o`, `Gleis ${track} · Ost`, 'ground', east, 'Go'],
    ]);
  });
}

function harbourLimit(n: Network): Signal[] {
  return build([
    [
      'SpKai',
      'Hafen · Ausfahrt zum Güterbahnhof',
      'ground',
      afterStart(n, 'hz2'),
      'Gw',
    ],
    [
      'SpBw',
      'Bw · Ausfahrt zum Güterbahnhof',
      'ground',
      afterStart(n, 'bwz'),
      'Gw',
    ],
  ]);
}

export function freightSignals(n: Network): Signal[] {
  return [
    ...entrySignals(n),
    ...groupExits(n),
    ...trackSignals(n),
    ...harbourLimit(n),
  ];
}

function rampLimit(
  id: string,
  name: string,
  position: StopMarker['position'],
  pullOutSignal: string,
): StopMarker {
  return {
    id,
    kind: 'shuntLimit',
    name,
    board: true,
    position,
    platform: false,
    pullOutSignal,
  };
}

export function freightMarkers(n: Network): StopMarker[] {
  const gw = afterStart(n, 'gw'),
    gx = fromEnd(n, 'gx', COVER + LIMIT_GAP),
    ga = fromEnd(n, 'ga', COVER + LIMIT_GAP),
    gu = beforeEnd(n, 'gu');
  return [
    rampLimit('Ra-gw', 'Rangierhalttafel Einfahrt West', gw, 'SpF'),
    rampLimit('Ra-gx', 'Rangierhalttafel Ausfahrt West', gx, 'SpWest'),
    rampLimit('Ra-ga', 'Rangierhalttafel Ausfahrt Ost', ga, 'SpH'),
    rampLimit('Ra-gu', 'Rangierhalttafel Einfahrt Ost', gu, 'SpG'),
  ];
}
