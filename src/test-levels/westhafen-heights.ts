import { findCrossings } from '../simulation/trackwork';
import { YARD_DEPTH } from './westhafen-layout';
import type { GroundLevel, Network, Point } from '../shared/types';

const HIGH = YARD_DEPTH;
const TURNOUT_CLEAR = 40;
const YARD_CLEAR = 25;
const UNDER_CLEAR = 8;
const UPPER = /^(p\d|p\do|p\dw|p\de|x\d|w12|ks|u1|b1)/;

const rect = (x0: number, y0: number, x1: number, y1: number): Point[] => [
  { x: x0, y: y0 },
  { x: x1, y: y0 },
  { x: x1, y: y1 },
  { x: x0, y: y1 },
];

export const STATION_DECK: GroundLevel = {
  outline: rect(-120, -22, 600, 35),
  height: HIGH,
};

function underpassEnd(n: Network, edgeId: string) {
  const distances = findCrossings(n)
    .flatMap((c) => c.members)
    .filter((m) => m.edgeId === edgeId)
    .map((m) => m.distance);
  return Math.max(0, ...distances) + UNDER_CLEAR;
}

function rampProfiles(n: Network): Record<string, [number, number][]> {
  const length = (id: string) => n.edges[id].geometry.length;
  const climb = (id: string): [number, number][] => [
    [underpassEnd(n, id), 0],
    [length(id) - YARD_CLEAR, HIGH],
  ];
  return {
    gw: [
      [TURNOUT_CLEAR, HIGH],
      [length('gw') - YARD_CLEAR, 0],
    ],
    ga: [
      [YARD_CLEAR, 0],
      [length('ga') - TURNOUT_CLEAR, HIGH],
    ],
    gx: climb('gx'),
    gu: climb('gu'),
  };
}

export function applyHeights(n: Network) {
  const ramps = rampProfiles(n);
  for (const edge of Object.values(n.edges)) {
    if (ramps[edge.id]) edge.geometry.profile = ramps[edge.id];
    else if (UPPER.test(edge.id)) edge.geometry.profile = [[0, HIGH]];
    else edge.bed = 'sand';
  }
  n.levels = [STATION_DECK];
}
