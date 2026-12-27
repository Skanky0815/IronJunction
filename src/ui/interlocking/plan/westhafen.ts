import type { Sheet } from './sheets';

const passenger: Sheet = {
  rows: [
    { j1: 16, x2a: 120, x1b: 252, w1: 702, w2: 775, ju: 985 },
    {
      wg: 16,
      x2b: 166,
      x1a: 206,
      postFork: 264,
      w4: 748,
      w3: 821,
      branchDescent: 904,
      je: 985,
    },
    { postBuffer: 435, branchMerge: 985 },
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
    post: [[310, 2]],
    p5: [[950, 2]],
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
  ends: { j1: 'Aw', wg: 'Aw', ju: 'Ao', je: 'Ao', branchMerge: 'Ao' },
  platforms: [
    [362, -0.5],
    [360, 0.5],
    [330, 2.5],
  ],
};

const freight: Sheet = {
  rows: [
    { g6w: 350, g6e: 650 },
    {
      j1: 15,
      gfw: 127,
      gwn: 219,
      g5w: 304,
      g5e: 696,
      gen: 781,
      gfe: 873,
      branchMerge: 985,
    },
    {},
    {
      wg: 15,
      gh: 98,
      gf: 127,
      gws: 219,
      glw0: 290,
      gle0: 710,
      ges: 781,
      gf2: 873,
      je: 985,
    },
    { bwg: 52, glwn1: 316, g2w: 386, g2e: 614, glen1: 684 },
    { bws: 180, glwn2: 362, g3w: 432, g3e: 568, glen2: 638 },
    { hh: 180, g4w: 408, g4e: 592 },
  ],
  bends: { bwz: [[110, 5]], hz2: [[52, 6]] },
  tracks: { g1: 'G1', g2: 'G2', g3: 'G3', g4: 'G4', g5: 'G5', g6: 'G6' },
  signals: { F: 38, SpG1o: 632, SpG5w: 378, SpG5o: 622, SpBw: 142, SpH: 117 },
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
    { p5e: 985 },
    { w2: 15, ju: 568, x4b: 774, p1e: 985 },
    { branchDescent: 15, je: 568, x4a: 728, p2e: 985 },
    { branchMerge: 287, branchToe: 476 },
    { gfe: 15 },
    { gf2: 15 },
  ],
  bends: {
    p5: [[61, 3]],
    gu: [[241, 4]],
    p5e: [
      [600, 3],
      [738, 0],
    ],
    ga: [[430, 5]],
  },
  tracks: { p1o2: 'P1', p2o4: 'P2' },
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
