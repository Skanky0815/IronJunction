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

export const s3LampStand = 0.05;
export function s3Lamp(end: number, side: number) {
  return {
    x: end > 0 ? S3.front : S3.rear,
    y: side * 0.95,
    z: 1.19 + 0.15 + s3LampStand,
  };
}

export function s3ServicePoints(
  kind: 'coal' | 'water' | 'sand',
  family: ExpressKey = 's3',
) {
  const sand = kind === 'sand';
  const spec = expressGeometry[family];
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
export const expressGeometry = { s3: S3, s4: S4, s51: S51, s52: S52 };
export type ExpressKey = keyof typeof expressGeometry;
