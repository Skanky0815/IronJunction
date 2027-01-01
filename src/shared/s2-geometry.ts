import type { S3 } from './s3-geometry';

export function erfurtTwin(base: typeof S3) {
  const length = 15.615;
  const half = length / 2;
  const shift = base.half - half;
  const joint = base.joint + shift;
  const tenderFront = base.tenderFront + shift;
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
    drivers: [-0.74, 1.66],
    leading: [3.55, 5.67],
    leadingRadius: 0.49,
    radius: 0.98,
    runningBoardZ: 1.61,
    drive: 1,
    cylinder: { x: 4.58, y: 1.155, z: 0.61 },
    chimney: { x: 5.68, y: 0, z: 4.29 },
    valve: { x: 0.25, y: 0.12, z: 3.71 },
    sand: { x: 2.15, y: 0, z: 3.27 },
  };
}
