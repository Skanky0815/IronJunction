import { CAB_FLOOR, fireboxBackhead } from './cab-interior';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { black, part, sides } from './vic-gear';

const brass = 0xb99455;
function instruments(s: number) {
  const y = s * 0.41;
  return [
    tube(p(-2.61, y, 2.27), p(-2.61, y, 3.04), 0.025, brass),
    tube(p(-2.57, y, 3.13), p(-2.67, y, 3.13), 0.126, brass),
    tube(p(-2.67, y, 3.13), p(-2.68, y, 3.13), 0.102, 0xe5dfcc),
    tube(p(-2.69, y, 3.13), p(-2.69, y + 0.052 * s, 3.19), 0.009, black),
    tube(p(-2.6, s * 0.56, 2.43), p(-2.78, s * 0.56, 2.43), 0.037, brass),
  ];
}
export function interior() {
  return part('interior', [
    box(-4.95, -1.4, 1.73, 2.71, 2.8, 0.04, CAB_FLOOR, 'platformWood'),
    box(-2.58, -0.71, 1.77, 0.34, 1.42, 1.06, black),
    tube(p(-2.58, 0, 2.83), p(-2.24, 0, 2.83), 0.71, black),
    fireboxBackhead({
      x: -2.586,
      half: 0.72,
      bottom: 1.77,
      shoulder: 2.83,
      top: 3.55,
    }),
    box(-2.64, -0.26, 1.93, 0.05, 0.52, 0.36, 0x171816),
    tube(p(-2.65, -0.23, 2.11), p(-2.65, 0.08, 2.11), 0.022, 0x797771),
    tube(p(-2.61, 0, 2.84), p(-2.86, 0.39, 2.91), 0.029, 0x912e20),
    box(-4.95, -0.39, 1.78, 0.06, 0.78, 0.54, black),
    ...sides.flatMap(instruments),
  ]);
}
