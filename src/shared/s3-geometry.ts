import { erfurtTwin } from './s2-geometry';
import { passengerSix } from './p6-geometry';
import { oldenburgExpress } from './oldenburg-express';
import { oldenburgNumber } from './oldenburg-numbers';
import { oldenburgPassenger } from './p41o-geometry';
const half = 8.15,
  joint = -2.08,
  tenderFront = -2.18;
export const S3 = {
  shift: 0,
  length: 2 * half,
  cylinder: { x: 5.87, y: 1.15, z: 0.62 },
  valve: { x: 0.04, y: 0.12, z: 3.57 },
  half,
  joint,
  tenderFront,
  engineCenter: (half + joint) / 2,
  tenderCenter: (tenderFront - half) / 2,
  front: half - 0.65,
  rear: -half + 0.65,
  drivers: [-0.7, 1.9],
  leading: [4.5, 6.7],
  radius: 0.99,
  stroke: 0.6,
  tenderAxles: [-6.37, -4.82, -3.27],
  chimney: { x: 5.7, y: 0, z: 4.2 },
  water: { x: -6.72, y: 0, z: 2.79 },
  sand: { x: 2.15, y: 0, z: 3.26 },
  coal: { x: -4.45, y: 0, z: 2.73 },
};
export const compoundApronZ = 1.44;
export const s3LampStand = 0.05;
export function s3Lamp(end: number, side: number, family?: ExpressKey) {
  return {
    x: end > 0 ? S3.front : S3.rear,
    y: side * 0.95,
    z:
      (family === 's101' && end > 0 ? compoundApronZ : 1.19) +
      0.15 +
      s3LampStand,
  };
}

export function s3ServicePoints(
  kind: 'coal' | 'water' | 'sand',
  family: ExpressKey = 's3',
  spec = expressGeometry[family],
) {
  const sand = kind === 'sand';
  const inlet = spec[kind];
  return [
    {
      id: sand ? 'sand:front' : 'tender-' + kind,
      part: sand ? ('engine' as const) : ('tender' as const),
      evidence: 'provisional' as const,
      position: {
        ...inlet,
        x:
          inlet.x + spec.shift - (sand ? spec.engineCenter : spec.tenderCenter),
      },
    },
  ];
}

const shift = 0.595;
const s4Half = 18.21 / 2;
export const S4 = {
  radius: S3.radius,
  stroke: S3.stroke,
  leading: S3.leading,
  valve: S3.valve,
  cylinder: S3.cylinder,
  drivers: S3.drivers,
  half: s4Half,
  shift,
  joint: joint + shift,
  tenderFront: tenderFront + shift,
  engineCenter: (s4Half + joint + shift) / 2,
  tenderCenter: (tenderFront + shift - s4Half) / 2,
  front: s4Half - 0.65 - shift,
  rear: -s4Half + 0.65 - shift,
  tenderAxles: [-7.99, -6.49, -4.73, -3.23],
  chimney: { x: 5.86, y: 0, z: 4.2 },
  water: { x: -7.68, y: 0, z: 2.79 },
  coal: { x: -4.98, y: 0, z: 2.73 },
  sand: { x: 3.08, y: 0, z: 3.26 },
};
export function tenLamp(key: 's10' | 's101' | 's102' | 'xiih2' | 'p6' | 's2') {
  const spec = expressGeometry[key];
  return (end: number, side: number) => ({
    ...s3Lamp(end, side, key),
    x: (end > 0 ? spec.front : spec.rear) + spec.shift,
  });
}
export function s6Lamp(end: number, side: number) {
  return { ...s3Lamp(end, side), x: (end > 0 ? S6.front : S6.rear) + S6.shift };
}
export function p42Lamp(end: number, side: number) {
  return {
    ...s3Lamp(end, side),
    x: (end > 0 ? P42.front : P42.rear) + P42.shift,
  };
}
export function p41Lamp(end: number, side: number) {
  return {
    ...s3Lamp(end, side),
    x: (end > 0 ? P41.front : P41.rear) + P41.shift,
  };
}
export function p41oLamp(end: number, side: number) {
  return {
    ...s3Lamp(end, side),
    x: (end > 0 ? P41O.front : P41O.rear) + P41O.shift,
  };
}
export function s52oLamp(end: number, side: number) {
  return {
    ...s3Lamp(end, side),
    x: (end > 0 ? S52O.front : S52O.rear) + S52O.shift,
  };
}
export function s3oLamp(end: number, side: number) {
  return {
    ...s3Lamp(end, side),
    x: (end > 0 ? S3O.front : S3O.rear) + S3O.shift,
  };
}
export function s52Lamp(end: number, side: number) {
  return {
    ...s3Lamp(end, side),
    x: (end > 0 ? S52.front : S52.rear) + S52.shift,
  };
}
export function s51Lamp(end: number, side: number) {
  return {
    ...s3Lamp(end, side),
    x: (end > 0 ? S51.front : S51.rear) + S51.shift,
  };
}
export function s4Lamp(end: number, side: number) {
  return { ...s3Lamp(end, side), x: (end > 0 ? S4.front : S4.rear) + S4.shift };
}

const hannoverHalf = 17.65 / 2;
const hannoverShift = hannoverHalf - half;
export const S51 = {
  ...S4,
  shift: hannoverShift,
  half: hannoverHalf,
  joint: joint + hannoverShift,
  tenderFront: tenderFront + hannoverShift,
  engineCenter: (hannoverHalf + joint + hannoverShift) / 2,
  tenderCenter: (tenderFront + hannoverShift - hannoverHalf) / 2,
  front: S3.front,
  rear: -hannoverHalf + 0.65 - hannoverShift,
  drivers: [-0.8, 1.9],
  tenderAxles: [-7.93, -6.38, -4.83, -3.28],
  chimney: { x: 5.85, y: 0, z: 4.2 },
  sand: { x: 3.36, y: 0, z: 3.55 },
};
const halleHalf = 17.761 / 2;
const halleShift = halleHalf - half;
export const S52 = {
  ...S4,
  half: halleHalf,
  shift: halleShift,
  joint: joint + halleShift,
  tenderFront: tenderFront + halleShift,
  engineCenter: (halleHalf + joint + halleShift) / 2,
  tenderCenter: (tenderFront + halleShift - halleHalf) / 2,
  front: S3.front,
  rear: -halleHalf + 0.65 - halleShift,
  chimney: { x: 5.92, y: 0, z: 4.2 },
  sand: { x: 3.08, y: 0, z: 3.41 },
};
const casselHalf = 16.411 / 2;
const casselShift = half - casselHalf;
export const P41 = {
  ...S3,
  length: 2 * casselHalf,
  half: casselHalf,
  shift: casselShift,
  front: casselHalf - 0.65 - casselShift,
  joint: joint + casselShift,
  tenderFront: tenderFront + casselShift,
  engineCenter: (casselHalf + joint + casselShift) / 2,
  tenderCenter: (tenderFront + casselShift - casselHalf) / 2,
  runningBoardZ: 1.53,
  drivers: [-0.5, 2.04],
  leading: [4.84, 6.84],
  radius: 0.875,
  cylinder: { ...S3.cylinder, x: 6.21, z: 0.505 },
  chimney: { ...S3.chimney, x: 5.9 },
  sand: { ...S3.sand, x: 2.38 },
};
const passengerHalf = 17.611 / 2;
const passengerShift = passengerHalf - half;
export const P42 = {
  ...S52,
  radius: 0.875,
  half: passengerHalf,
  shift: passengerShift,
  joint: joint + passengerShift,
  tenderFront: tenderFront + passengerShift,
  engineCenter: (passengerHalf + joint + passengerShift) / 2,
  tenderCenter: (tenderFront + passengerShift - passengerHalf) / 2,
  rear: -passengerHalf + 0.65 - passengerShift,
  cylinder: { ...S3.cylinder, z: 0.505 },
  sand: { ...S3.sand, x: 2.46 },
  coal: { ...S4.coal, z: 2.98 },
  tenderAxles: [-7.87, -6.45, -4.91, -3.49],
  chimney: { ...S3.chimney, x: 5.97 },
};
const cologneHalf = 18.35 / 2,
  cologneShift = cologneHalf - 8.87;
const cologneBoilerZ = 2.6095;
export const S6 = {
  ...S4,
  boilerZ: cologneBoilerZ,
  half: cologneHalf,
  shift: cologneShift,
  front: 8.22,
  rear: -cologneHalf + 0.65 - cologneShift,
  joint: joint + cologneShift,
  tenderFront: tenderFront + cologneShift,
  engineCenter: (cologneHalf + joint + cologneShift) / 2,
  tenderCenter: (tenderFront + cologneShift - cologneHalf) / 2,
  drivers: [-0.78, 2.22],
  leading: [5.02, 7.22],
  radius: 1.05,
  stroke: 0.63,
  cylinder: { x: 6.42, y: 1.15, z: 0.68 },
  valve: { x: 0.04, y: 0.12, z: cologneBoilerZ + 1.33 },
  chimney: { x: 7.13, y: 0, z: cologneBoilerZ + 1.51 },
  sand: { x: 3.34, y: 0, z: cologneBoilerZ + 1.09 },
};
export const tenTenderBase = 1.19;
export const tenCabLift = 0.33;
export const tenTankTop = 2.447 + tenCabLift;
export const tenEmblemZ = (tenTenderBase + tenTankTop) / 2;
function tenTender(compound: boolean) {
  return {
    tenderAxles: [-9, -7.2, -5.2, -3.4],
    water: {
      x: compound ? -9.41 : -9.24,
      y: 0,
      z: tenTankTop + 0.15,
    },
    coal: { x: -5.54, y: 0, z: tenTankTop + (compound ? 0.79 : 0.73) },
  };
}
const tenRear = tenderFront - 8;
function tenBoiler(compound: boolean) {
  const deck = compound ? 1.61 : 2.08;
  const boilerRadius = 0.81;
  const boilerZ = (compound ? 2 * S4.radius : deck) + boilerRadius;
  return {
    deck,
    boilerRadius,
    boilerZ,
    valve: { x: 0.12, y: 0.13, z: boilerZ + (compound ? 1.3 : 1.07) },
    chimney: {
      x: compound ? 7.9 : 7.66,
      y: 0,
      z: boilerZ + (compound ? 1.51 : 1.36),
    },
    sand: {
      x: compound ? 4.08 : 3.86,
      y: 0,
      z: boilerZ + (compound ? 1.26 : 1.21),
    },
  };
}
function tenGeometry(compound: boolean, half = compound ? 10.555 : 10.375) {
  const shift = 0.65 - half - tenRear;
  const last = joint + (compound ? 1.65 : 1.4);
  return {
    ...S4,
    half,
    shift,
    front: half - shift - 0.65,
    rear: tenRear,
    joint: joint + shift,
    tenderFront: tenderFront + shift,
    engineCenter: (half + joint + shift) / 2,
    tenderCenter: (tenderFront + shift - half) / 2,
    drivers: [last, last + 2.6, last + 4.7],
    leading: [last + 6.9, last + 9.1],
    ...tenTender(compound),
    drive: compound ? 1 : 2,
    stroke: compound ? 0.66 : 0.63,
    cylinder: { x: compound ? 6.49 : 7.31, y: 1.155, z: 0.99 },
    ...tenBoiler(compound),
    doorX: compound ? 8.88 : 8.62,
    numberX: compound ? (6.94 + 8.64) / 2 : 7.31,
  };
}
export const S10 = tenGeometry(false);
export const S101 = tenGeometry(true);
export const S102 = {
  ...tenGeometry(false, 10.6),
  sand: { ...S10.sand, x: 5.12 },
};
const saxonHalf = 18.971 / 2,
  saxonShift = saxonHalf - 0.6 - 1.225 - 7,
  saxonJoint = saxonShift - 2.1,
  saxonTender = saxonJoint - 0.222;
export const XIIH2 = {
  shift: saxonShift,
  half: saxonHalf,
  joint: saxonJoint,
  tenderFront: saxonTender,
  engineCenter: (saxonHalf + saxonJoint) / 2,
  tenderCenter: (saxonTender - saxonHalf) / 2,
  bufferReach: 0.6,
  cabLift: 0.18,
  front: 8.225,
  rear: -9.546,
  drivers: [-0.2, 1.55, 3.3],
  leading: [4.85, 7],
  leadingRadius: 0.5325,
  rodLength: 2.8,
  spokes: 16,
  pistonInset: 0.42,
  drive: 1,
  radius: 0.785,
  stroke: 0.6,
  tenderAxles: [-8.536, -6.936, -5.036, -3.436],
  chimney: { x: 6.84, y: 0, z: 4.24 },
  cylinder: { x: 5.95, y: 1.15, z: 0.405 },
  valve: { x: 0.45, y: 0.12, z: 3.72 },
  water: { x: -8.78, y: 0, z: 2.84 },
  coal: { x: -5.05, y: 0, z: 3.39 },
  sand: { x: 4, y: 0, z: 3.87 },
};
const hartmannHalf = 16.792 / 2,
  hartmannShift = hartmannHalf - S3.half;
export const VIIIV1 = {
  ...S3,
  length: 16.792,
  half: hartmannHalf,
  shift: hartmannShift,
  joint: S3.joint + hartmannShift,
  tenderFront: S3.tenderFront + hartmannShift,
  engineCenter: S3.engineCenter + hartmannShift,
  tenderCenter: S3.tenderCenter,
  rear: -hartmannHalf + 0.65 - hartmannShift,
  drivers: [-0.7, 1.8],
  leading: [4.2, 6.45],
  leadingRadius: 0.6225,
  radius: 0.9425,
  stroke: 0.63,
  tenderAxles: [-6.86, -5.11, -3.36],
  chimney: { x: 5.97, y: 0, z: 4.2 },
  sand: { x: 2.72, y: 0, z: 3.58 },
  cylinder: { x: 5.57, y: 1.15, z: 0.56 },
  water: { x: -7.21, y: 0, z: 2.79 },
  coal: { x: -4.7, y: 0, z: 3.04 },
};
export function viiiv1Lamp(end: number, side: number) {
  return {
    ...s3Lamp(end, side),
    x: (end > 0 ? VIIIV1.front : VIIIV1.rear) + hartmannShift,
  };
}
export const S3O = oldenburgExpress(S3, P42, S4.water, 17.461);
export const S52O = {
  ...oldenburgExpress(S3, P42, S4.water, 17.661),
  boilerZ: 2.5,
  leading: [4.5, 6.57],
  sand: { ...S52.sand, z: 3.58 },
  valve: { ...S52.valve, z: 3.67 },
  chimney: { ...S52.chimney, x: 5.94 },
};
export const P41O = oldenburgPassenger(P41);
export const P6 = passengerSix(S4);
export const expressGeometry = {
  s2: erfurtTwin(S3),
  p6: P6,
  p41o: P41O,
  s52o: S52O,
  s3o: S3O,
  s10: S10,
  s102: S102,
  s101: S101,
  s6: S6,
  s3: S3,
  s4: S4,
  s51: S51,
  viiiv1: VIIIV1,
  xiih2: XIIH2,
  p41: P41,
  p42: P42,
  s52: S52,
};
export const xiih2Lamp = tenLamp('xiih2');
export const S2 = expressGeometry.s2;
export type ExpressKey = keyof typeof expressGeometry;
export const s3oNumber = (serial: number, kind: 'purchase' | 'service') =>
  oldenburgNumber('s3o', serial, kind)!;
