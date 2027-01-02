export const S1_TYPES = {
  normal: {
    length: 14.892,
    radius: 0.98,
    stroke: 0.6,
    cylinders: [0.42, 0.42],
    layout: '1B n2',
  },
  hannover: {
    length: 14.803,
    radius: 0.93,
    stroke: 0.58,
    cylinders: [0.42, 0.66],
    layout: '1B n2v',
  },
} as const;

const half = S1_TYPES.normal.length / 2;
const leading = half - 0.65 - 1.842;
const drive = leading - 2;
const coupled = drive - 2.5;
const joint = coupled - 1.55;
const tenderFront = joint - 0.1;
const tankTop = 2.74;
export const S1 = {
  ...S1_TYPES.normal,
  half,
  joint,
  tenderFront,
  engineCenter: (half + joint) / 2,
  tenderCenter: (tenderFront - half) / 2,
  front: half - 0.65,
  rear: -half + 0.65,
  drivers: [coupled, drive],
  leading,
  leadingRadius: 0.565,
  tenderAxles: [3.3, 1.65, 0].map((d) => tenderFront - 1.21 - d),
  tenderRadius: 0.49,
  sand: { x: 3.99, y: 0, z: 2.98 },
  tankTop,
  water: { x: -6.31, y: 0, z: tankTop + 0.085 },
  coal: { x: -4.06, y: 0, z: 2.82 },
  chimney: { x: 5.974, y: 0, z: 4.15 },
  cylinder: { x: 6.16, y: 1.14, z: 0.65 },
  valve: { x: 0.73, y: 0.12, z: 3.07 },
};

export function s1ServicePoints(
  kind: 'coal' | 'water' | 'sand',
  gear: SingleLeadingGear = S1,
) {
  const sand = kind === 'sand';
  const inlet = gear[kind];
  return [
    {
      id: sand ? 'sand:front' : 'tender-' + kind,
      part: sand ? ('engine' as const) : ('tender' as const),
      evidence: 'provisional' as const,
      position: {
        ...inlet,
        x: inlet.x - (sand ? gear.engineCenter : gear.tenderCenter),
      },
    },
  ];
}

export const P31 = {
  ...S1,
  radius: 0.875,
  stroke: 0.56,
  cylinders: [0.4, 0.4],
  cylinder: { ...S1.cylinder, z: 0.545 },
};
const compoundHalf = 15.218 / 2;
const compoundJoint = compoundHalf - 8.868;
const compoundFront = compoundJoint - 0.1;
const first = compoundJoint + 1.25;
const tankHeight = 2.5;
export const P32 = {
  ...P31,
  length: 2 * compoundHalf,
  half: compoundHalf,
  front: compoundHalf - 0.65,
  rear: 0.65 - compoundHalf,
  joint: compoundJoint,
  tenderFront: compoundFront,
  engineCenter: (compoundHalf + compoundJoint) / 2,
  tenderCenter: (compoundFront - compoundHalf) / 2,
  tenderAxles: [1.1, 2.75, 4.4].map((d) => 0.65 - compoundHalf + d),
  tankTop: tankHeight,
  water: { x: -6.08, y: 0, z: tankHeight + 0.085 },
  coal: { x: -4.24, y: 0, z: 2.66 },
  drivers: [first, first + 2.3],
  sand: { ...P31.sand, x: 1.6 },
  layout: '1B n2v',
  radius: 0.865,
  leadingRadius: 0.575,
  leading: first + 5,
  cylinders: [0.42, 0.6],
  stroke: 0.58,
  cylinder: { x: 3.9, y: 1.14, z: 0.53 },
};
const earlyHalf = 14.823 / 2;
export const p2TenderShift = P32.half - earlyHalf;
const earlyFront = P32.tenderFront + p2TenderShift;
export const P2 = {
  ...P31,
  length: 2 * earlyHalf,
  half: earlyHalf,
  front: earlyHalf - 0.65,
  rear: 0.65 - earlyHalf,
  joint: earlyFront + 0.1,
  tenderFront: earlyFront,
  engineCenter: (earlyHalf + earlyFront + 0.1) / 2,
  tenderCenter: (earlyFront - earlyHalf) / 2,
  drivers: [0.35, 2.85],
  leading: 4.85,
  radius: 0.79,
  leadingRadius: 0.49,
  stroke: 0.6,
  cylinders: [0.42, 0.42],
  cylinder: { ...P31.cylinder, z: 0.46 },
  tankTop: P32.tankTop,
  water: { ...P32.water, x: P32.water.x + p2TenderShift },
  coal: { ...P32.coal, x: P32.coal.x + p2TenderShift },
  tenderAxles: P32.tenderAxles.map((x) => x + p2TenderShift),
};
const p1Half = 14.776 / 2;
const p1Shift = P2.half - p1Half;
export const P1 = {
  ...P2,
  layout: "1'B n2",
  length: 2 * p1Half,
  half: p1Half,
  front: p1Half - 0.65,
  rear: 0.65 - p1Half,
  joint: P2.joint + p1Shift,
  engineCenter: (p1Half + P2.joint + p1Shift) / 2,
  tenderFront: P2.tenderFront + p1Shift,
  tenderCenter: P2.tenderCenter + p1Shift,
  drivers: [0.25, 2.85],
  leading: 4.65,
  tenderAxles: P2.tenderAxles.map((x) => x + p1Shift),
  water: { ...P2.water, x: P2.water.x + p1Shift },
  coal: { ...P2.coal, x: P2.coal.x + p1Shift },
};
const P2M_HALF = 14.773 / 2;
const delta = P2.half - P2M_HALF;
export const P2M = {
  ...P2,
  length: 2 * P2M_HALF,
  half: P2M_HALF,
  front: P2.front - delta,
  rear: P2.rear + delta,
  joint: P2.joint + delta,
  tenderFront: P2.tenderFront + delta,
  tenderCenter: P2.tenderCenter + delta,
  radius: 0.875,
  leadingRadius: 0.575,
  stroke: 0.56,
  cylinder: { ...P2.cylinder, z: 0.545 },
  tenderAxles: P2.tenderAxles.map((x) => x + delta),
  water: { ...P2.water, x: P2.water.x + delta },
  coal: { ...P2.coal, x: P2.coal.x + delta },
};
export const P31M = { ...P31 };
const freightHalf = 13.175 / 2;
const freightFront = P1.joint - 0.1;
export const G1 = {
  ...P1,
  layout: 'B n2',
  length: 2 * freightHalf,
  half: freightHalf,
  front: freightHalf - 0.65,
  rear: 0.65 - freightHalf,
  engineCenter: (freightHalf + P1.joint) / 2,
  tenderCenter: (freightFront - freightHalf) / 2,
  drivers: [0.94, 3.94],
  radius: 0.675,
  stroke: 0.61,
  leading: undefined,
  leadingRadius: 0,
  tenderAxles: [-5.12, -2.36],
  tankTop: 2.4,
  water: { x: -5.34, y: 0, z: 2.485 },
  coal: { x: -3.24, y: 0, z: 2.71 },
  cylinder: { x: 5.36, y: 1.14, z: 0.35 },
  chimney: { ...S1.chimney, x: 4.82, z: 4.2 },
  valve: { x: 1.82, y: 0, z: 3.61 },
  sand: { x: 1.82, y: 1.073, z: 1.565 },
};
const marschHalf = 14.97 / 2;
const marschShift = P32.half - marschHalf;
const marschJoint = P32.joint + marschShift;
export const G2 = {
  ...P1,
  layout: 'B1 n2',
  length: 2 * marschHalf,
  half: marschHalf,
  front: marschHalf - 0.65,
  rear: 0.65 - marschHalf,
  joint: marschJoint,
  tenderFront: marschJoint - 0.1,
  engineCenter: (marschHalf + marschJoint) / 2,
  tenderCenter: P32.tenderCenter + marschShift,
  drivers: [2.68, 4.62],
  leading: undefined,
  leadingRadius: 0,
  trailing: 0.15,
  trailingRadius: 0.565,
  cylinder: { ...P1.cylinder, z: 0.48 },
  tenderAxles: P32.tenderAxles.map((x) => x + marschShift),
  water: { ...P32.water, x: P32.water.x + marschShift },
  coal: { ...P32.coal, x: P32.coal.x + marschShift },
  sand: { ...P1.sand, x: 3.58 },
};
const goodsHalf = 15.99 / 2;
export const goodsShift = S1.half - goodsHalf;
const goodsBoiler = 2.03;
export const G51 = {
  ...S1,
  layout: "1'C n2",
  length: 2 * goodsHalf,
  half: goodsHalf,
  front: goodsHalf - 0.65,
  rear: 0.65 - goodsHalf,
  boilerZ: goodsBoiler,
  cabShift: -0.32,
  chamberShift: 0.4,
  joint: S1.joint + goodsShift,
  tenderFront: S1.tenderFront + goodsShift,
  tenderCenter: S1.tenderCenter + goodsShift,
  drivers: [0.055, 2.055, 4.055],
  radius: 0.675,
  stroke: 0.63,
  leading: 6.355,
  leadingRadius: 0.5,
  cylinders: [0.48, 0.48],
  cylinder: { x: 5.44, y: 1.14, z: 0.225 },
  tenderAxles: S1.tenderAxles.map((x) => x + goodsShift),
  water: { ...S1.water, x: S1.water.x + goodsShift },
  coal: { ...S1.coal, x: S1.coal.x + goodsShift },
  sand: { x: 2.93, y: 0, z: goodsBoiler + 0.98 },
  chimney: { x: 6.206, y: 0, z: goodsBoiler + 1.96 },
  valve: { ...S1.valve, x: 0.41, z: goodsBoiler + 1.09 },
};
const boiler54 = 2;
const half54 = 16.168 / 2;
const offset54 = G51.half - half54;
export const G54 = {
  ...G51,
  layout: "1'C n2v",
  length: 2 * half54,
  half: half54,
  front: half54 - 0.65,
  rear: 0.65 - half54,
  joint: G51.joint + offset54,
  tenderFront: G51.tenderFront + offset54,
  tenderCenter: G51.tenderCenter + offset54,
  tenderAxles: G51.tenderAxles.map((x) => x + offset54),
  water: { ...G51.water, x: G51.water.x + offset54 },
  coal: { ...G51.coal, x: G51.coal.x + offset54 },
  drivers: [0.255, 1.93, 3.605],
  leading: 6.255,
  cylinders: [0.5, 0.75],
  cylinder: { x: 4.98, y: 1.14, z: 0.22 },
  boilerZ: boiler54,
  cabDrop: 0.15,
  middleDeck: 1.56,
  chimney: { ...G51.chimney, z: boiler54 + 1.96 },
  sand: { ...G51.sand, z: boiler54 + 0.98 },
  valve: { ...G51.valve, z: boiler54 + 1.09 },
};
const g41Half = 15.508 / 2;
const g41Shift = S1.half - g41Half;
export const G41 = {
  ...S1,
  layout: 'C n2' as const,
  length: 2 * g41Half,
  half: g41Half,
  front: g41Half - 0.65,
  rear: 0.65 - g41Half,
  joint: S1.joint + g41Shift,
  tenderFront: S1.tenderFront + g41Shift,
  tenderCenter: S1.tenderCenter + g41Shift,
  drivers: [1.554, 2.954, 4.954],
  radius: 0.67,
  stroke: 0.63,
  leading: undefined,
  leadingRadius: 0,
  cylinders: [0.45, 0.45],
  tenderAxles: S1.tenderAxles.map((x) => x + g41Shift),
  water: { ...S1.water, x: S1.water.x + g41Shift },
  coal: { ...S1.coal, x: S1.coal.x + g41Shift },
  sand: { x: 3.606, y: 0, z: 2.85 },
  chimney: { x: 6.096, y: 0, z: 4.25 },
  cylinder: { x: 6.466, y: 1.14, z: 0.318 },
  valve: { x: 0.696, y: 0.12, z: 2.95 },
};
const g42Half = 15.362 / 2;
const tenderShift42 = P32.half - g42Half;
export const engineShift42 = g42Half - G41.half;
const move42 = <T extends { x: number }>(p: T) => ({
  ...p,
  x: p.x + engineShift42,
});
export const G42 = {
  ...G41,
  layout: 'C n2v' as const,
  half: g42Half,
  length: 2 * g42Half,
  front: g42Half - 0.65,
  rear: 0.65 - g42Half,
  joint: P32.joint + tenderShift42,
  tenderFront: P32.tenderFront + tenderShift42,
  engineCenter: (g42Half + P32.joint + tenderShift42) / 2,
  tenderCenter: P32.tenderCenter + tenderShift42,
  drivers: G41.drivers.map((x) => x + engineShift42),
  cylinders: [0.46, 0.65],
  chimney: move42(G41.chimney),
  valve: move42(G41.valve),
  cylinder: move42(G41.cylinder),
  sand: move42(G41.sand),
  tenderAxles: P32.tenderAxles.map((x) => x + tenderShift42),
  tankTop: P32.tankTop,
  water: { ...P32.water, x: P32.water.x + tenderShift42 },
  coal: { ...P32.coal, x: P32.coal.x + tenderShift42 },
};
const half43 = 15.1 / 2;
const tenderShift43 = P32.half - half43;
const joint43 = P32.joint + tenderShift43;
export const G43 = {
  ...G42,
  length: 2 * half43,
  half: half43,
  front: half43 - 0.65,
  rear: 0.65 - half43,
  joint: joint43,
  tenderFront: joint43 - 0.1,
  engineCenter: (half43 + joint43) / 2,
  tenderCenter: (joint43 - 0.1 - half43) / 2,
  tenderAxles: P32.tenderAxles.map((x) => x + tenderShift43),
  water: { ...P32.water, x: P32.water.x + tenderShift43 },
  coal: { ...P32.coal, x: P32.coal.x + tenderShift43 },
  drivers: [1.02, 2.77, 4.72],
  radius: 0.675,
  cylinders: [0.46, 0.68],
  cylinder: { x: 6.26, y: 1.14, z: 0.24 },
  boilerZ: 2.12,
  deck: 1.49,
  chimney: { x: 5.89, y: 0, z: 3.83 },
  valve: { x: 0.65, y: 0.12, z: 3.19 },
  sand: { x: 4.12, y: 0, z: 3.09 },
};
export function isG4(
  g: SingleLeadingGear,
): g is typeof G41 | typeof G42 | typeof G43 {
  return g === G41 || g === G42 || g === G43;
}

export const singleLeading = {
  g42: G42,
  g43: G43,
  g41: G41,
  g51: G51,
  g54: G54,
  g2: G2,
  g1: G1,
  p31m: P31M,
  s1: S1,
  p2m: P2M,
  p1: P1,
  p2: P2,
  p31: P31,
  p32: P32,
};
export type SingleFamily = keyof typeof singleLeading;
export type SingleLeadingGear = (typeof singleLeading)[SingleFamily];
