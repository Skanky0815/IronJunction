import type { Sheet } from './sheets';

const passenger: Sheet = {
  width: 1160,
  rows: [
    { j1: 16, x2a: 120, x1b: 252, w1: 702, w2: 757, ju: 1145 },
    {
      wg: 16,
      x2b: 166,
      x1a: 206,
      postFork: 262,
      w4: 748,
      w3: 803,
      branchDescent: 922,
      je: 1145,
    },
    { postBuffer: 435, branchMerge: 1145 },
    {
      p3k: 150,
      wp3: 230,
      ep3: 440,
      cleaningFork: 564,
      ekRE: 726,
      wr1: 750,
      wr2: 807,
      r1e: 980,
    },
    { wu1: 276, sa: 376, sb: 402, b1e: 506, ekRS: 610, r2e: 980 },
    { p4k: 150, wp4: 230, ep4: 448, r3e: 980 },
  ],
  bends: {
    post: [[308, 2]],
    p5: [[960, 2]],
    p4o: [[564, 5]],
    ksR: [[680, 4]],
    r2: [[853, 4]],
    r3: [[842, 5]],
  },
  tracks: {
    p1: 'P1',
    p2: 'P2',
    p3: 'P3',
    p4: 'P4',
    post: 'Post',
    r1: 'R1',
    r2: 'R2',
    r3: 'R3',
  },
  signals: { P1: 612, P2: 574, SpO2: 870, K: 1040, L: 1054 },
  ends: { j1: 'Aw', wg: 'Aw', ju: 'Ao', je: 'Ao', branchMerge: 'Ao' },
  platforms: [
    [362, -0.5],
    [360, 0.5],
    [330, 2.5],
  ],
};

const freight: Sheet = {
  width: 1110,
  rows: [
    { g6w: 506, g6e: 734 },
    {
      j1: 15,
      gfw: 262,
      gwn: 345,
      g5w: 460,
      g5e: 780,
      gen: 891,
      gfe: 970,
      branchMerge: 1095,
    },
    {},
    {
      wg: 15,
      gh: 238,
      gf: 262,
      gws: 345,
      glw0: 414,
      gle0: 820,
      ges: 891,
      gf2: 970,
      je: 1095,
    },
    { bwg: 192, glwn1: 440, g2w: 506, g2e: 724, glen1: 794 },
    { bws: 60, glwn2: 486, g3w: 552, g3e: 678, glen2: 748 },
    { hh: 60, g4w: 528, g4e: 702 },
  ],
  bends: { bwz: [[134, 5]], hz2: [[192, 6]] },
  tracks: { g1: 'G1', g2: 'G2', g3: 'G3', g4: 'G4', g5: 'G5', g6: 'G6' },
  signals: { F: 154, G: 1044, H: 1044, SpG1o: 742, SpG5w: 534, SpG5o: 706 },
  ends: {
    j1: 'Aw',
    wg: 'Aw',
    branchMerge: 'Ao',
    je: 'Ao',
    hh: 'Hafen',
    bws: 'Bw',
  },
};

const west: Sheet = {
  rows: [
    { p1w: 15, j1: 320, x2a: 788, x1b: 985 },
    { p2w: 15, wg: 320, x2b: 834, x1a: 985 },
    { gfw: 985 },
    { gh: 985 },
  ],
  bends: { gx: [[412, 2]], gw: [[412, 3]] },
  tracks: { p1wk: 'P1', p2wk: 'P2' },
  ends: {
    p1w: 'Großstadt',
    p2w: 'Großstadt',
    x1a: 'Ww',
    x1b: 'Ww',
    gh: 'Gw',
    gfw: 'Gw',
  },
};

const east: Sheet = {
  rows: [
    { branchToe: 572, p5e: 985 },
    { w2: 15, ju: 640, x4b: 810, p1e: 985 },
    { branchDescent: 15, je: 640, x4a: 764, p2e: 985 },
    { branchMerge: 287 },
    { gfe: 15 },
    { gf2: 15 },
  ],
  bends: {
    p5: [[61, 3]],
    gu: [[241, 4]],
    p5m: [
      [320, 3],
      [440, 0],
    ],
    ga: [[502, 5]],
  },
  tracks: { p1o2: 'P1', p2o4: 'P2' },
  signals: { D4: 430 },
  ends: {
    w2: 'Wo',
    branchDescent: 'Wo',
    gfe: 'Go',
    gf2: 'Go',
    p5e: 'Falkenried',
    p1e: 'Rosenburg',
    p2e: 'Rosenburg',
  },
};

export const westhafen: Record<string, Sheet> = {
  Aw: west,
  Ao: east,
  Ww: passenger,
  Wo: passenger,
  Gw: freight,
  Go: freight,
};
