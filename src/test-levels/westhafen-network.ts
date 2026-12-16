import {
  buildTurnouts,
  findCrossings,
  geometryIssues,
} from '../simulation/trackwork';
import { westhafenTracks } from './westhafen-tracks';
import { HARBOUR_TIGHT_EDGES } from './westhafen-harbour-tracks';
import { DEPOT_TIGHT_EDGES } from './westhafen-depot';
import { UNDERPASSES } from './westhafen-junctions';
import {
  westhafenInterlockings,
  westhafenSwitches,
} from './westhafen-switches';
import { westhafenMarkers, westhafenSignals } from './westhafen-signals';
import { westhafenLines, westhafenPortals } from './westhafen-lines';
import { lineIssues } from '../simulation/world-lines';
import { portalIssues } from '../simulation/portals';
import type { Network } from '../shared/types';
import { Y } from './westhafen-layout';

function linkLines(n: Network) {
  n.lines = westhafenLines();
  n.portals = westhafenPortals(n);
  const linked = [
    ...lineIssues(n),
    ...portalIssues(
      n,
      n.lines.map((line) => line.id),
    ),
  ];
  if (linked.length) throw Error(linked.join('; '));
}

function westhafenCrossings(n: Network) {
  return findCrossings(n)
    .filter((c) => !c.members.some((m) => UNDERPASSES.includes(m.edgeId)))
    .map((c) =>
      c.members.some((m) => m.edgeId === 'p3x')
        ? { ...c, name: 'Kreuzungsweiche P2/P3', slip: 'ks' }
        : c,
    );
}

const RAMP_DIRECTIONS: [string, 1 | -1][] = [
  ['gw', 1],
  ['gx', 1],
  ['ga', 1],
  ['gu', -1],
];

const westhafenStations = (): Network['stations'] => [
  {
    id: 'westhafen',
    name: 'Westhafen',
    trackIds: ['p1', 'p2', 'p3', 'p4'],
    freightTrackIds: [],
    platforms: [
      { id: 'I', name: 'Bahnsteig I', west: 20, east: 240, y: 4 },
      { id: 'IIa', name: 'Bahnsteig IIa', west: 20, east: 185, y: 12 },
      { id: 'IIb', name: 'Bahnsteig IIb', west: 20, east: 185, y: 29 },
    ],
  },
];

export function westhafenNetwork(): Network {
  const n = westhafenTracks();
  n.switches = westhafenSwitches();
  n.interlockings = westhafenInterlockings();
  n.turnouts = buildTurnouts(n);
  n.crossings = westhafenCrossings(n);
  const issues = geometryIssues(n, [
    ...HARBOUR_TIGHT_EDGES,
    ...DEPOT_TIGHT_EDGES,
  ]);
  if (issues.length) throw Error(issues.join('; '));
  n.signals = westhafenSignals(n);
  n.stopMarkers = westhafenMarkers(n);
  linkLines(n);
  n.engineShed = { stalls: 1, edgeId: 'shed' };
  for (const [id, direction] of RAMP_DIRECTIONS)
    n.edges[id].trainDirection = direction;
  n.quay = { west: 140, east: 360, edge: Y.quay, cranes: [190, 250, 310] };
  n.stations = westhafenStations();
  return n;
}
