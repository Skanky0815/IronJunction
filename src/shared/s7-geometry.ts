import type { S4 } from './s3-geometry';

export function atlantic(base: typeof S4) {
  const length = 18.405;
  const half = length / 2;
  const shift = base.shift + base.half - half;
  const joint = base.joint - base.shift + shift;
  const tenderFront = base.tenderFront - base.shift + shift;
  return {
    ...base,
    length,
    half,
    shift,
    joint,
    tenderFront,
    engineCenter: (half + joint) / 2,
    tenderCenter: (tenderFront - half) / 2,
    front: half - shift - 0.65,
    drivers: [1.04, 3.14],
    leading: [5.09, 7.29],
    trailing: -1.56,
    trailingRadius: 0.625,
    runningBoardZ: 1.28,
    valve: { x: 0.21, y: 0.12, z: 3.85 },
    drive: 1,
    cylinder: { x: 6.19, y: 1.155, z: 0.59 },
    chimney: { x: 5.96, y: 0, z: 4.2 },
    sand: { x: 4.92, y: 0, z: 3.52 },
  };
}
