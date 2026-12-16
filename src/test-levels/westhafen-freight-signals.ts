import { afterStart, at, beforeEnd, build } from './westhafen-signal-kit';
import type { Network, Signal, StopMarker } from '../shared/types';

const GROUP = ['g1', 'g2', 'g3', 'g4'];
const LADDER_CLEAR = 25;

function entrySignals(n: Network): Signal[] {
  return build([
    [
      'F',
      'Einfahrt Güterbahnhof West',
      'semaphore',
      beforeEnd(n, 'gw', 'gf'),
      'Gw',
      { arms: 1 },
    ],
    [
      'G',
      'Einfahrt Güterbahnhof Ost',
      'semaphore',
      afterStart(n, 'gu', 'gf2'),
      'Go',
      { arms: 1 },
    ],
  ]);
}

function groupExits(n: Network): Signal[] {
  const west = afterStart(n, 'g1w', 'gf'),
    east = beforeEnd(n, 'g1o', 'gf2'),
    group = { groupEdges: GROUP, arms: 1 as const };
  return build([
    ['R', 'Gruppenausfahrt West · G1–G4', 'semaphore', west, 'Gw', group],
    ['S', 'Gruppenausfahrt Ost · G1–G4', 'semaphore', east, 'Go', group],
  ]);
}

function trackEnds(n: Network, edgeId: string) {
  const length = n.edges[edgeId].geometry.length;
  return edgeId === 'g1'
    ? [afterStart(n, 'g1', 'glw0'), beforeEnd(n, 'g1', 'gle0')]
    : [at(edgeId, LADDER_CLEAR, -1), at(edgeId, length - LADDER_CLEAR, 1)];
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
    ['SpH', 'Grenze Hafen · Gw 1', 'ground', afterStart(n, 'hz', 'gh'), 'Gw'],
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
    rampLimit(
      'Ra-gw',
      'Rangierhalttafel Einfahrt West',
      afterStart(n, 'gw', 'wg'),
    ),
    rampLimit(
      'Ra-gx',
      'Rangierhalttafel Ausfahrt West',
      beforeEnd(n, 'gx', 'j1'),
    ),
    rampLimit(
      'Ra-ga',
      'Rangierhalttafel Ausfahrt Ost',
      beforeEnd(n, 'ga', 'je'),
    ),
    rampLimit(
      'Ra-gu',
      'Rangierhalttafel Einfahrt Ost',
      beforeEnd(n, 'gu', 'ju'),
    ),
  ];
}
