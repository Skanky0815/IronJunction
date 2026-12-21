import { afterStart, at, beforeEnd, build } from '../signal-kit';
import type { Network, Signal, StopMarker } from '../../shared/types';

const GROUP = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'];
const LADDER_CLEAR = 25;

function entrySignals(n: Network): Signal[] {
  return build([
    [
      'F',
      'Einfahrt Güterbahnhof West',
      'semaphore',
      beforeEnd(n, 'gw'),
      'Gw',
      { arms: 1 },
    ],
    [
      'H',
      'Einfahrt Güterbahnhof Hauptstrecke',
      'semaphore',
      afterStart(n, 'ga'),
      'Go',
      { arms: 2 },
    ],
    [
      'G',
      'Einfahrt Güterbahnhof Ost',
      'semaphore',
      afterStart(n, 'gu'),
      'Go',
      { arms: 1 },
    ],
  ]);
}

function groupExits(n: Network): Signal[] {
  const south = { groupEdges: GROUP.slice(0, 4), arms: 1 as const };
  const north = { groupEdges: GROUP.slice(4), arms: 1 as const };
  const r = afterStart(n, 'g1w'),
    rn = afterStart(n, 'gnwl');
  const s = beforeEnd(n, 'g1o'),
    sn = beforeEnd(n, 'gnel');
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
      'SpH',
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
): StopMarker {
  return {
    id,
    kind: 'shuntLimit',
    name,
    board: true,
    position,
    platform: false,
  };
}

export function freightMarkers(n: Network): StopMarker[] {
  return [
    rampLimit('Ra-gw', 'Rangierhalttafel Einfahrt West', afterStart(n, 'gw')),
    rampLimit('Ra-gx', 'Rangierhalttafel Ausfahrt West', beforeEnd(n, 'gx')),
    rampLimit('Ra-ga', 'Rangierhalttafel Ausfahrt Ost', beforeEnd(n, 'ga')),
    rampLimit('Ra-gu', 'Rangierhalttafel Einfahrt Ost', beforeEnd(n, 'gu')),
  ];
}
