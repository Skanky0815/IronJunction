import { bavarianServicePoints } from './p35n-geometry';
const half = 8.75,
  joint = -2.54,
  tenderFront = -2.84;
const at = (x: number, y: number, z: number) => ({ x, y, z });
const water = (s: number) => at(-7.478, 1.02 * s, 2.875);
export const G34H = {
  model: 'Bayerische G 3/4 H',
  short: 'G 3/4 H',
  serial: '7055',
  half,
  joint,
  tenderFront,
  engineCenter: (half + joint) / 2,
  tenderCenter: (tenderFront - half) / 2,
  leading: 6.53,
  radius: 0.675,
  drive: [-0.17, 1.83, 3.83],
  axles: [-7.52, -5.7, -3.88, -0.17, 1.83, 3.83, 6.53],
  chimney: at(6.42, 0, 4.28),
  valve: at(0.94, 0, 3.94),
  cylinder: at(5.53, 1.14, 0.43),
  sand: at(3.43, 0, 4.21),
  sandHinge: at(3.22, 0, 4.18),
  doorHinge: at(7.18, 0.726, 2.72),
  coal: at(-5.09, 0, 3.32),
  water,
  waterHinge: (s: number) => at(-7.848, s * 1.02, 2.835),
  entryHinge: (s: number) => at(-2.04, s * 1.438, 1.585),
  frontStep: at(-2.275, 1.52, 0.805),
  rearStep: at(-8.208, 1.15, 0.485),
};

export const g34hOffset = (unit: 'engine' | 'tender') =>
  unit === 'engine' ? -G34H.engineCenter : -G34H.tenderCenter;
export const g34hServicePoints = (kind: 'water' | 'coal' | 'sand') =>
  bavarianServicePoints(kind, G34H);
