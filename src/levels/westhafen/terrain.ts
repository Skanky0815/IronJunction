import type { LevelData } from '../catalog';
import { NORTH_QUAY_LENGTH, QUAY_HEAD, WATER_REACH } from '../quay';
import { VIADUCT_HALF_WIDTH, type Terrain } from '../terrain';
import { X, Y, YARD_DEPTH } from './layout';
import type { PortalPlan } from '../road-structures';
import { WESTHAFEN_NORTH } from './shore';
import { EAST_ARCH, WEST_TRUSS, ROAD_PORTAL } from './landmarks';
import { BRIDGE_HALF } from './landmarks';
import { westhafenBanks } from './relief';
export const SPAN = 3.8;
export const HALF_DEPTH = (Y.p2 - Y.p1) / 2 + VIADUCT_HALF_WIDTH + 0.04;
export const portal: PortalPlan = {
  halfWidth: SPAN,
  halfDepth: HALF_DEPTH,
  outerHalfWidth: 6.5,
  spring: 2.45,
  rise: 2.65,
  top: YARD_DEPTH - 0.02,
};
export const terrain: Terrain = {
  terrace: {
    anchor: 'r2e',
    relief: (n) =>
      n.nodes.j1 && n.nodes.ju ? westhafenBanks(n).height : undefined,
    openings: [
      {
        ...ROAD_PORTAL,
        halfWidth: portal.halfWidth,
        halfDepth: portal.halfDepth + 1,
        archMargin: 3,
      },
      ...[EAST_ARCH, WEST_TRUSS].map((p) => ({
        ...p,
        halfWidth: BRIDGE_HALF,
        halfDepth: 5,
      })),
    ],
  },

  basin: {
    head: QUAY_HEAD,
    reach: WATER_REACH,
    width: NORTH_QUAY_LENGTH,
    west: -400,
    east: -140,
    inset: 56,
  },
  quayView: { north: WESTHAFEN_NORTH, southMargin: 340 },
};

export const bed: LevelData['map']['bed'] = {
  base: 'ballast',
  exceptions: [],
  transitions: {},
  limits: [
    {
      node: 'branchDescent',
      offset: ROAD_PORTAL.x - X.branchDescent,
      edges: ['p1o2', 'p2o2'],
      reverse: ['p1o2', 'p2o2'],
    },
    { node: 'x2a', offset: -10, edges: ['p1wk', 'p2wk'] },
    {
      node: 'gh',
      turnoutEdge: 'gw',
      offset: -12,
      edges: ['gw', 'gx'],
      reverse: ['gx'],
    },
  ],
};
