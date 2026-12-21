import type {
  FootbridgePlan,
  TerminalPlan,
  HallPlan,
  BridgePlan,
} from '../station-structures';
import { PLATFORM_P1, THROUGH_SPACING, YARD_DEPTH } from './layout';
import { BRIDGE_HALF } from './landmarks';
export const eastBridge: FootbridgePlan = {
  landings: [
    { id: 'Ia', y: 4 - PLATFORM_P1 },
    { id: 'Ib', y: -12 },
    { id: 'IIb', y: -29 },
  ],
};
export const hall: HallPlan = {
  length: 216,
  spacing: THROUGH_SPACING,
  overhang: 5.5,
  lift: 1.85,
  rise: 3.2,
  bayLength: 12,
  entranceInset: 3.6,
  labels: ['Ia', 'Ib'],
  signFrames: [3, 6, 10, 14, 17],
  passengers: (
    [
      'stationmaster',
      'traveller',
      'lady',
      'worker',
      'lady',
      'child',
      'traveller',
    ] as const
  ).map((kind, i) => ({
    kind,
    x: [-51, -50, -16, 9, 50, 70, 99][i],
    side: i % 2 ? 1 : -1,
    angle: i * 1.1,
  })),
};
export const arch: BridgePlan = {
  length: 2 * BRIDGE_HALF,
  spacing: THROUGH_SPACING,
  clearance: 3.46,
  deck: YARD_DEPTH,
  rise: 18,
  panels: 20,
};
export const truss: BridgePlan = { ...arch, rise: 10.6 };
const stations = [-48, 12, 72];
const signs = stations.flatMap((x) =>
  [-1, 1].map((s) => ({
    x,
    y: s < 0 ? -7.65 : 8.45,
    text: s < 0 ? 'IIa' : 'IIb',
  })),
);

const waiting: TerminalPlan['waiting'] = [
  ['stationmaster', -89, -0.5],
  ['traveller', -88, 0.5],
  ['lady', -85, 8.5],
  ['worker', -73, -7.65],
  ['lady', -51, -8],
  ['child', -50, -7.8],
  ['traveller', -44, -8.6],
  ['worker', -39, 8],
  ['stationmaster', -29, 8.5],
  ['countrywoman', -22, 7.8],
  ['traveller', -17, -8],
  ['worker', 6, 8.8],
  ['lady', 17, -8.6],
  ['traveller', 18, -8.1],
  ['countrywoman', 38, 8],
  ['worker', 50, -8.1],
  ['traveller', 61, 8.3],
  ['lady', 64, 8.7],
];

export const terminal: TerminalPlan = {
  signs,
  waiting,
  carts: [
    [-66, 8.48, 0],
    [15, -8.32, Math.PI],
  ],
  seats: [-45, -10, 28, 63].flatMap((x) =>
    [-1, 1].map((s) => ({
      x,
      y: s < 0 ? -8.5 : 9.36,
      yaw: s === 1 ? Math.PI : 0,
    })),
  ),
};
