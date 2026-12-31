import { bavarianServicePoints } from './p35n-geometry';
const half = 11.075,
  joint = -3.31,
  tenderFront = -3.38;
const at = (x: number, y: number, z: number) => ({ x, y, z });
const drive = [1.6, 3.65, 5.7],
  leading = 8.4,
  trailing = -1.9,
  front = -5.15,
  rear = -8.3;
export const XVIIIH = {
  model: 'Sächsische XVIII H',
  short: 'XVIII H',
  serial: '201',
  half,
  joint,
  tenderFront,
  engineCenter: (half + joint) / 2,
  tenderCenter: (tenderFront - half) / 2,
  leading,
  trailing,
  front,
  rear,
  drive,
  radius: 0.9525,
  axles: [
    rear - 0.75,
    rear + 0.75,
    front - 0.8,
    front + 0.8,
    trailing,
    ...drive,
    leading - 1.075,
    leading + 1.075,
  ],
  chimney: at(8.38, 0, 4.55),
  valve: at(0.74, 0, 4.14),
  cylinder: at(8, 1.14, 0.55),
  sand: at(5.86, 0, 4.306),
  sandHinge: at(5.65, 0, 4.276),
  doorHinge: at(9.055, 0.79, 2.95),
  coal: at(-6.15, 0, 3.39),
  water: (s: number) => at(-9.68, s * 1.02, 2.98),
  waterHinge: (s: number) => at(-10.05, s * 1.02, 2.94),
  frontStep: at(-2.93, 1.425, 0.823),
  rearStep: at(-10.54, 1.15, 0.485),
};
export const xviiihOffset = (unit: 'engine' | 'tender') =>
  unit === 'engine' ? -XVIIIH.engineCenter : -XVIIIH.tenderCenter;
export const xviiihServicePoints = (kind: 'sand' | 'water' | 'coal') =>
  bavarianServicePoints(kind, XVIIIH);

export function xviiihNumber(n: number, kind: 'purchase' | 'service') {
  const index = 2 * (n - 1) + Number(kind === 'service');
  const serial = index < 10 ? 196 + ((index + 5) % 10) : 196 + index;
  return XVIIIH.short + ' · ' + serial;
}
