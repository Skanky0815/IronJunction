import type { P41 } from './s3-geometry';
export function oldenburgPassenger(base: typeof P41) {
  const half = 15.263 / 2,
    front = 6.5,
    shift = half - front - 0.65;
  const joint = -2.08 + shift,
    tenderFront = -2.18 + shift;
  return {
    ...base,
    half,
    length: 2 * half,
    front,
    shift,
    joint,
    tenderFront,
    rear: -half + 0.65 - shift,
    engineCenter: (half + joint) / 2,
    tenderCenter: (tenderFront - half) / 2,
    drivers: [-0.595, 1.805],
    leading: [3.895, 5.705],
    cylinder: { ...base.cylinder, x: 5.265 },
    chimney: { ...base.chimney, x: 4.85 },
    sand: { ...base.sand, x: 2.62 },
  };
}
