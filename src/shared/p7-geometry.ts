import type { S4 } from './s3-geometry';

export function frankfurt(base: typeof S4) {
  const length = 18.05;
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
    drivers: [-0.44, 1.49, 3.42],
    leading: [5.66, 7.46],
    radius: 0.875,
    stroke: 0.64,
    spokes: 18,
    runningBoardZ: 1.47,
    water: { ...base.water, z: 2.98 },
    coal: { ...base.coal, z: 3.04 },
    drive: 1,
    cylinder: { x: 4.67, y: 1.155, z: 0.55 },
    chimney: { x: 6.35, y: 0, z: 4.2 },
    sand: { x: 2.45, y: 0, z: 3.48 },
  };
}
