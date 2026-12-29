import { westhafen } from './westhafen';

export type Position = [x: number, row: number];
export type Sheet = {
  width?: number;
  rows: Record<string, number>[];
  bends?: Record<string, Position[]>;
  tracks: Record<string, string>;
  ends: Record<string, string>;
  platforms?: Position[];
  signals?: Record<string, number>;
};

const falkenried: Sheet = {
  width: 1240,
  rows: [
    {
      goodsShedEnd: 480,
      goodsJunction: 640,
      townCoalEnd: 720,
      freeRampEnd: 780,
      sawJunction: 1220,
    },
    { g4East: 725 },
    { b: 380, c: 805 },
    { bw: 334, g2West: 450, cw: 851 },
    {
      approach: 14,
      west: 129,
      a: 205,
      ekwEast: 454,
      platformWest: 495,
      platformEast: 735,
      d: 951,
      e: 1060,
      f: 1120,
      east: 1226,
    },
    { ekwSouth: 358 },
    { depot: 96, mineJunction: 1220 },
  ],
  bends: {
    goodsLead: [[679, 0]],
    g4: [[426, 1]],
    g4o: [[759, 1]],
    g0: [
      [541, 5],
      [689, 5],
    ],
    ab: [[251, 3]],
    cd2: [[905, 3]],
    bwLead: [[312, 6]],
    sawLead: [[1198, 1]],
  },
  tracks: { g0: '1', g1: '2', g2: '3', g3: '4', g4: '5' },
  ends: {
    approach: 'Westhafen',
    east: 'Lindenau',
    depot: 'Bw',
    goodsShedEnd: 'Schuppen',
    freeRampEnd: 'Rampe',
    sawJunction: 'Sägewerk',
    mineJunction: 'Zeche',
  },
  platforms: [[615, 4.5]],
  signals: {
    A: 87,
    N: 1172,
    SpS: 1100,
    SpM: 1126,
    SpO: 1002,
    Sp4w: 448,
    Sp2o: 648,
    Sp2w: 576,
    Q2: 576,
    P2: 648,
  },
};

const kleinwalde: Sheet = {
  rows: [
    { approach: 14, west: 245, east: 793, end: 940 },
    { junction: 291 },
    { street: 337, divider: 650, ramp: 830 },
  ],
  bends: { loop: [[747, 1]] },
  tracks: { platform: '1', loop: '2', loading: '3' },
  ends: { approach: 'Lindenau', ramp: 'Rampe' },
  platforms: [[520, -0.5]],
};

const lindenau: Sheet = {
  rows: [
    { valley: 15, west: 240, east: 755, end: 985 },
    { forest: 15, south: 240 },
    { yard: 370, stub: 760 },
    { fork: 416, park: 760 },
    { load: 760 },
  ],
  bends: { L2: [[709, 1]], lead: [[286, 2]], L5: [[462, 4]] },
  tracks: { L1: '1', L2: '2', L3: '3', L4: '4', L5: '5' },
  ends: { valley: 'Falkenried', forest: 'Kleinwalde', end: 'Rosenburg' },
  platforms: [
    [495, -0.5],
    [495, 1.5],
  ],
};

const rosenburg: Sheet = {
  rows: [
    { w: 15, a: 240, b: 760, e: 985 },
    { ws: 15, c: 240, d: 760, es: 985 },
    { end: 760 },
  ],
  bends: { R3: [[286, 2]] },
  tracks: { R1: '1', R2: '2', R3: '3' },
  ends: { w: 'Westhafen', e: 'Oststadt', ws: 'Lindenau', es: 'Großstadt' },
  platforms: [
    [500, -0.5],
    [500, 1.5],
  ],
};

const eichenfeld: Sheet = {
  rows: [
    { w: 15, a: 240, b: 750, e: 985 },
    { k0: 140, k: 240, j: 660, z: 750, o: 985 },
    { m: 286, n: 614 },
    { v: 15, c: 240, d: 660, f: 752, g: 804, h: 985 },
    {},
    { r: 240, s: 600 },
    { l: 240 },
  ],
  bends: {
    G5: [
      [286, 4],
      [614, 4],
    ],
    L: [[554, 6]],
    lead: [[660, 5]],
  },
  tracks: {
    M1: '1',
    P3: '3',
    U2: 'Umfahrung',
    G2: '2',
    G5: '5',
    G6: '6',
    L: 'Kohlehandel',
  },
  ends: {
    w: 'Westhafen',
    e: 'Rosenburg',
    o: 'Kleinwalde',
    v: 'Großstadt',
    h: 'Falkenried',
  },
  platforms: [
    [490, -0.5],
    [490, 0.5],
  ],
};

export const sheets: Record<string, Sheet> = {
  Fw: falkenried,
  Fo: falkenried,
  Kwf: kleinwalde,
  Lf: lindenau,
  Rf: rosenburg,
  Ef: eichenfeld,
  ...westhafen,
  Bk: {
    rows: [{ east: 15, eastBoundary: 985 }],
    tracks: {},
    ends: { east: 'Falkenried', eastBoundary: 'Lindenau' },
  },
  Bkw: {
    rows: [{ approach: 15, west: 985 }],
    tracks: {},
    ends: { approach: 'Westhafen', west: 'Falkenried' },
  },
};
