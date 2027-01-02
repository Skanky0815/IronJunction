import { findCrossingsIn } from '../../simulation/trackwork-crossings';
import { X, YARD_DEPTH } from './layout';
import type { GroundLevel, Network, Point } from '../../shared/types';

const HIGH = YARD_DEPTH;
const TURNOUT_CLEAR = 40;
const WEST_LEVEL_RUN = X.westThroat - X.westFork - X.westDive + 80;
const UNDER_CLEAR = 8;
const STATION =
  /^(post$|p[12](ok|wm|lead)?$|p[34]|x[12]$|w12|ks|u1|b1|r[wd123]$)/;
const UPPER = /^(post$|p\d|p\do|p\dw|p\de|x\d|w12|ks|u1|b1|r[wd123]$)/;

const rect = (x0: number, y0: number, x1: number, y1: number): Point[] => [
  { x: x0, y: y0 },
  { x: x1, y: y0 },
  { x: x1, y: y1 },
  { x: x0, y: y1 },
];

export const STATION_DECK: GroundLevel = {
  outline: rect(-120, -22, X.roadBridge - 8, 35),
  height: HIGH,
};

function underpassEnd(n: Network, edgeId: string) {
  const distances = findCrossingsIn(Object.values(n.edges))
    .flatMap((c) => c.members)
    .filter((m) => m.edgeId === edgeId)
    .map((m) => m.distance);
  return Math.max(0, ...distances) + UNDER_CLEAR;
}

function levelRun(n: Network, id: 'ga' | 'gx' | 'gw' | 'p5link' | 'p5') {
  const edge = n.edges[id];
  const sw = n.switches.find(
    (s) => s.nodeId === (id === 'gw' ? edge.from : edge.to),
  );
  const turnout = n.turnouts.find((t) => t.switchId === sw?.id);
  const clear = turnout?.clearance[id] ?? 0;
  return Math.max(TURNOUT_CLEAR, clear + 2);
}

function rampProfiles(n: Network): Record<string, [number, number][]> {
  const length = (id: string) => n.edges[id].geometry.length;

  return {
    gw: [
      [levelRun(n, 'gw'), HIGH],
      [length('gw') - WEST_LEVEL_RUN, 0],
    ],
    ga: [
      [X.eastDive - X.eastFork, 0],
      [length('ga') - levelRun(n, 'ga'), HIGH],
    ],
    gx: [
      [underpassEnd(n, 'gx'), 0],
      [length('gx') - levelRun(n, 'gx'), HIGH],
    ],
    ...branchProfiles(n),
  };
}

function branchProfiles(n: Network): Record<string, [number, number][]> {
  const length = (id: string) => n.edges[id].geometry.length;
  return {
    p5: [
      [95, HIGH],
      [Math.min(290, length('p5') - levelRun(n, 'p5')), 0],
    ],
    gu: [[0, 0]],
    p5m: [[0, 0]],
    p5link: [
      [TURNOUT_CLEAR, 0],
      [length('p5link') - levelRun(n, 'p5link'), HIGH],
    ],
    p5e: [
      [TURNOUT_CLEAR, 0],
      [TURNOUT_CLEAR + 210, HIGH],
    ],
  };
}

export function applyHeights(n: Network) {
  const ramps = rampProfiles(n);
  for (const edge of Object.values(n.edges)) {
    if (ramps[edge.id]) edge.geometry.profile = ramps[edge.id];
    else if (UPPER.test(edge.id)) {
      edge.geometry.profile = [[0, HIGH]];
      if (STATION.test(edge.id)) edge.bed = 'sand';
    } else edge.bed = 'sand';
  }
  const junctions = n.interlockings.filter(
    (box) => box.id === 'Aw' || box.id === 'Ao',
  );
  n.levels = [
    STATION_DECK,
    ...junctions.map(({ point: { x, y } }) => ({
      outline: rect(x - 7, y - 4, x + 7, y + 4),
      height: HIGH,
    })),
  ];
}
