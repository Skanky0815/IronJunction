import { harbourTable } from './depot';
import { bayAt } from '../../simulation/table-geometry';
import { westhafenTracks } from './tracks';
import { HARBOUR_QUAY, HARBOUR_TIGHT_EDGES } from './harbour-tracks';
import { DEPOT_TIGHT_EDGES } from './depot';
import { applyHeights } from './heights';
import { UNDERPASSES } from './junctions';
import { westhafenInterlockings, westhafenSwitches } from './switches';
import { westhafenMarkers, westhafenSignals } from './signals';
import type { Network } from '../../shared/types';

export const diamonds = [
  { kind: 'diamond', tracks: ['p2', 'p3o'], reach: 18 },
  {
    kind: 'scissors',
    tracks: ['wToNorth', 'wToSouth'],
    outer: ['wNorth', 'wSouth'],
    reach: 9.25,
  },
  {
    kind: 'scissors',
    tracks: ['eToNorth', 'eToSouth'],
    outer: ['eNorth', 'eSouth'],
    reach: 9.25,
  },
] as const;

export const platformWater: NonNullable<Network['platformCrane']> = {
  tracks: ['p3k', 'p4k'],
  distance: 22,
};
function crossings(found: Network['crossings']) {
  return found
    .filter((c) => !c.members.some((m) => UNDERPASSES.includes(m.edgeId)))
    .map((c) =>
      c.members.some((m) => m.edgeId === 'p3clean')
        ? { ...c, name: 'EKW P4/Nebenstrecke', slip: 'ksR' }
        : c,
    )
    .map((c) =>
      c.members.some((m) => m.edgeId === 'p3o')
        ? { ...c, name: 'Kreuzung P2/P3' }
        : c,
    );
}

const RAMP_DIRECTIONS: [string, 1 | -1][] = [
  ['gw', 1],
  ['gx', 1],
  ['p5link', -1],
];

function tracks() {
  const n = westhafenTracks();
  n.interlockings = westhafenInterlockings();
  n.switches = westhafenSwitches(n.interlockings);
  return n;
}
function equipment(n: Network) {
  applyHeights(n);
  n.signals = westhafenSignals(n);
  n.stopMarkers = westhafenMarkers(n);

  n.engineShed = {
    stalls: harbourTable.bays.filter((bay) => !bay.outdoor).length,
    edgeId: bayAt(harbourTable, 0).track,
  };
  for (const [id, direction] of RAMP_DIRECTIONS)
    n.edges[id].trainDirection = direction;
  n.quay = HARBOUR_QUAY;
  n.platformCrane = structuredClone(platformWater);
}
export const layout = {
  tracks,
  crossings,
  equipment,
  tight: [...HARBOUR_TIGHT_EDGES, ...DEPOT_TIGHT_EDGES],
};
