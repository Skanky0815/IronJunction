import { bavarianServicePoints } from './p35n-geometry';
const half = 9.67,
  joint = -2.54,
  tenderFront = -2.84;
const at = (x: number, y: number, z: number) => ({ x, y, z });
const rear = -7.915,
  front = -4.41;
const drive = [0.52, 1.92, 3.52, 5.12, 6.52];
export const BAY55 = {
  model: 'Bayerische G 5/5',
  short: 'G 5/5',
  serial: '5801',
  half,
  joint,
  tenderFront,
  engineCenter: (half + joint) / 2,
  tenderCenter: (tenderFront - half) / 2,
  rear,
  front,
  radius: 0.635,
  drive,
  axles: [rear - 0.775, rear + 0.775, front - 0.775, front + 0.775, ...drive],
  chimney: at(7.838, 0, 4.36),
  valve: at(0.46, 0, 3.99),
  cylinder: at(7.79, 1.14, 0.42),
  sand: at(drive[2], 0, 4.13),
  sandHinge: at(drive[2] - 0.21, 0, 4.1),
  doorHinge: at(8.42, 0.79, 2.75),
  coal: at(-5.55, 0, 3.32),
  water: (s: number) => at(-8.398, s * 1.02, 2.875),
  waterHinge: (s: number) => at(-8.768, s * 1.02, 2.835),
  frontStep: at(-2.275, 1.52, 0.805),
  rearStep: at(-9.128, 1.15, 0.485),
};
export const bay55Offset = (unit: 'engine' | 'tender') =>
  unit === 'engine' ? -BAY55.engineCenter : -BAY55.tenderCenter;
export const bay55ServicePoints = (kind: 'sand' | 'coal' | 'water') =>
  bavarianServicePoints(kind, BAY55);
