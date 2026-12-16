import { sCurveLength } from './westhafen-curves';

export const Y = {
  p1: 0,
  p2: 8,
  p3: 16,
  u1: 20.5,
  p4: 25,
  north: -12,
  g1: 55,
  g2: 59.5,
  g3: 64,
  g4: 68.5,
  bw: 66,
  harbourHook: 370,
  pullEnd: 610,
  k1: 514,
  z1: 519,
  f1: 524,
  f2: 539,
  l1: 551,
  q1: 555.5,
  quay: 560,
};

export const MAIN = sCurveLength(Y.p2 - Y.p1);
export const LOOP = sCurveLength(Y.u1 - Y.p3);
export const UNDERPASS_ANGLE = (15 * Math.PI) / 180;
export const RAMP_ANGLE = (7 * Math.PI) / 180;
export const YARD_DEPTH = 6;
export const RAMP_GRADIENT = 50;

export const X = {
  lineLength: 1600,
  x1a: -80,
  x1b: -80 + MAIN,
  wg: -500,
  westFork: 60,
  westDive: 200,
  wp3: 45,
  wp4: 75,
  u1w: 45 + LOOP,
  wu1: 75 + LOOP,
  sa: 260 - LOOP,
  sb: 280 - LOOP,
  ep3: 260,
  ep4: 280,
  b1End: 320,
  p3Bend: 280,
  p4Bend: 330,
  w2: 480,
  ladderWest: 20,
  ladderEast: 660,
  eastFork: 720,
  eastDive: 980,
  crossoverGap: 40,
  underpassRun: 130,
  depotLength: 65,
  harbourEnd: 340,
  z1k: 100,
  z1f: 190,
};
