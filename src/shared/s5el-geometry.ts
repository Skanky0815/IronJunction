import { S51 } from './s3-geometry';
export const S5EL = {
  ...S51,
  drive: 0,
  stroke: 0.64,
  leadingRadius: 0.45,
  cylinder: { x: 3.57, y: 1.155, z: 0.99 },
  valve: { x: 0.06, y: 0.12, z: 3.72 },
  chimney: { ...S51.chimney, x: 5.51 },
  sand: { ...S51.sand, x: 1.94, z: 3.65 },
  coal: { ...S51.coal, z: 2.88 },
  water: { ...S51.water, z: 2.55 },
  tenderAxles: [-7.99, -6.59, -4.66, -3.26],
};
