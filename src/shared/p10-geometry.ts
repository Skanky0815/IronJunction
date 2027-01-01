import type { S102 } from './s3-geometry';

export function mountain(base: typeof S102) {
  const length = 22.89,
    half = length / 2;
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
    ...runningGear,
    water: { ...base.water, z: 2.86 },
    coal: { ...base.coal, z: 3.32 },
  };
}
const runningBoardZ = 2.119;
const boilerZ = runningBoardZ + 0.751,
  boilerRadius = 0.931;

export const mountainPlateZ = boilerZ;
export const mountainPlateY = 0.986;

export const mountainCylinderX = 9.11;
const runningGear = {
  drivers: [1.41, 3.41, 5.41, 7.41],
  leading: [10.21],
  trailing: -1.39,
  trailingRadius: 0.55,
  radius: 0.875,
  stroke: 0.66,
  spokes: 18,
  drive: 2,
  cabLift: runningBoardZ - 1.889,
  runningBoardZ,
  boilerZ,
  boilerRadius,
  doorX: 10.36,
  cylinder: { x: mountainCylinderX, y: 1.155, z: 0.56 },
  valve: { x: 0.53, y: 0.13, z: boilerZ + 1.14 },
  chimney: { x: 8.96, y: 0, z: boilerZ + 1.245 },
  sand: { x: 5.37, y: 0, z: boilerZ + 1.18 },
};
