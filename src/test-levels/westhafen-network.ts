import {
  buildTurnouts,
  findCrossings,
  geometryIssues,
} from '../simulation/trackwork';
import { PLATFORM_P1, X } from './westhafen-layout';
import { westhafenTracks } from './westhafen-tracks';
import { HARBOUR_QUAY, HARBOUR_TIGHT_EDGES } from './westhafen-harbour-tracks';
import { DEPOT_TIGHT_EDGES } from './westhafen-depot';
import { applyHeights } from './westhafen-heights';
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
      c.members.some((m) => m.edgeId === 'p3clean')
        ? { ...c, name: 'EKW P4/Wagenreinigung', slip: 'ksR' }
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
  ['ga', 1],
  ['gu', -1],
];

const westhafenStations = (): Network['stations'] => [
  {
    id: 'westhafen',
    name: 'Westhafen',
    navigation: {
      timetable: 'runs',
      jumps: [
        { id: 'bw', label: 'Bw', edgeId: 'shed', distance: 162, scale: 3.8 },
      ],
    },
    trackIds: ['p1', 'p2', 'p3', 'p4'],
    freightTrackIds: [],
    platforms: [
      {
        id: 'Ia',
        name: 'Bahnsteig Ia · P1',
        west: X.platformWest,
        east: 240,
        y: PLATFORM_P1 - 4,
      },
      {
        id: 'Ib',
        name: 'Bahnsteig Ib / IIa · P2 und P3',
        west: X.platformWest,
        east: 240,
        y: 12,
      },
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
  applyHeights(n);
  const issues = geometryIssues(n, [
    ...HARBOUR_TIGHT_EDGES,
    ...DEPOT_TIGHT_EDGES,
  ]);
  if (issues.length) throw Error(issues.join('; '));
  n.signals = westhafenSignals(n);
  n.stopMarkers = westhafenMarkers(n);
  linkLines(n);
  n.engineShed = { stalls: 5, edgeId: 'stall3' };
  for (const [id, direction] of RAMP_DIRECTIONS)
    n.edges[id].trainDirection = direction;
  n.quay = HARBOUR_QUAY;
  n.platformCrane = { tracks: ['p3k', 'p4k'], distance: 22 };
  n.stations = westhafenStations();
  return n;
}
