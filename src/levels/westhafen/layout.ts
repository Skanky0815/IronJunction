import { sCurveLength } from './curves';

export const BUNKER_OFFSET = { x: -1, y: 1.5 };
export const THROUGH_SPACING = 4.5;
const p2 = 8;
const p1 = p2 - THROUGH_SPACING;
export const Y = {
  p1,
  p2,
  p3: 16,
  branch: -19,
  u1: 20.5,
  p4: 25,
  north: p1 - 12,
  g1: 55,
  g2: 59.5,
  g3: 64,
  g4: 68.5,
  g5: 50.5,
  g6: 46,
  bw: 76,
};

export const PLATFORM_P1 = Y.p1;
export const HALL_AXIS = Y.p2 - THROUGH_SPACING / 2;

export const MAIN = sCurveLength(Y.p2 - Y.p1);
export const LOOP = sCurveLength(Y.u1 - Y.p3);
export const UNDERPASS_ANGLE = (15 * Math.PI) / 180;
export const YARD_DEPTH = 6;
export const RAMP_GRADIENT = 50;

const westCrossover = -230;
const westThroat = -93.97392222801011;
const westDive = westThroat - 55;
const eastDive = 900;
const eastMerge = eastDive + 610;
const crossoverGap = 40;
const b1End = 320;

export const X = {
  lineLength: 1600,
  platformWest: -10,
  platformEast: 240,
  x1a: westCrossover,
  x1b: westCrossover + MAIN,
  westMerge: westDive - 583.14,
  westThroat,
  westFork: 60,
  westDive,
  loopWest: 45,
  sa: 260 - LOOP,
  sb: 280 - LOOP,
  ep3: 260,
  ep4: 280,
  b1End,
  p3Bend: b1End,
  p4Bend: 310,
  w2: 480,
  ladderWest: 20,
  ladderEast: 660,
  roadBridge: 627,
  eastFork: 780,
  eastDive,
  eastMerge,
  crossoverGap,
  branchDescent: 646,
  northBend: eastMerge + 60,
  depotLength: 220,
};
