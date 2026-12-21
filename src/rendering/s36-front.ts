import { BAVARIAN_LOCO_PAINT as colors } from './bavarian-loco-paint';

import { point as p } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
const iron = colors.iron,
  rim = colors.rim,
  steel = colors.steel;
const shoulder = [
  [0.76, 1.34],
  [1.5, 1.72],
  [1.5, 1.94],
  [1.43, 2.08],
  [0.85, 2.96],
];
export function smokeboxSaddle(color: number) {
  const opposite = shoulder.map(([y, z]) => [-y, z]).reverse();
  const profile = [...shoulder, ...opposite];
  const front = profile.map(([y, z]) => p(8.55, y, z));
  const back = profile.map(([y, z]) => p(7.54, y, z));
  return [
    box(8.54, -0.91, 1.35, 0.13, 1.82, 0.91, color),
    surface(front, color, 'locomotivePaint'),
    surface([...back].reverse(), color, 'locomotivePaint'),
    ...front.map((q, i) => {
      const j = (i + 1) % front.length;
      return surface([back[i], q, front[j], back[j]], color, 'locomotivePaint');
    }),
  ];
}
export function insideCylinder(s: number) {
  const at = (x: number) => p(x, s * 0.285, 1.745);
  return [
    tube(at(8.655), at(8.79), 0.278, iron),
    tube(at(8.79), at(8.815), 0.247, steel),
    tube(at(8.815), at(8.84), 0.207, rim),
    tube(at(8.84), at(8.856), 0.19, steel),
    tube(at(8.856), at(8.95), 0.118, iron),
    tube(at(8.95), at(9.03), 0.088, rim),
    tube(at(9.03), at(9.65), 0.058, iron),
    tube(at(9.65), at(9.68), 0.061, steel),
    ...[0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i * Math.PI) / 3,
        y = s * 0.285 + 0.163 * Math.cos(a),
        z = 1.745 + 0.163 * Math.sin(a);
      return tube(p(8.85, y, z), p(8.884, y, z), 0.023, iron);
    }),
    tube(p(8.66, s * 0.687, 1.79), p(8.755, s * 0.687, 1.79), 0.223, iron),
    tube(p(8.755, s * 0.687, 1.79), p(8.78, s * 0.687, 1.79), 0.176, rim),
    tube(p(8.78, s * 0.687, 1.79), p(8.8, s * 0.687, 1.79), 0.144, iron),
  ];
}
function frontHandrail(s: number) {
  const { black } = colors;
  const at = (u: number) =>
    p(9.1 - 0.34 * u, s * (1.33 - 0.37 * u), 1.34 + 1.61 * u);
  const bend = [
    at(0),
    at(1),
    p(8.74, s * 0.955, 2.99),
    p(8.72, s * 0.925, 3.015),
    p(8.72, s * 0.87, 3.015),
  ];
  return [
    ...bend.slice(1).map((end, i) => tube(bend[i], end, 0.021, black)),
    tube(at(0), at(0.04), 0.046, black),
    tube(p(9.1, s * 1.33, 0.36), at(0), 0.026, black),
    ...[0.36, 0.69, 1.02].map((h) =>
      box(8.92, s * 1.395 - 0.11, h, 0.36, 0.22, 0.04, black),
    ),
    ...[0.23, 0.46].map((u) => {
      const { x, y, z } = at(u);
      return box(x - 0.106, y - 0.104, z, 0.212, 0.208, 0.036, black);
    }),
    tube(p(8.72, s * 0.912, 3.015), p(8.72, s * 0.87, 3.015), 0.046, black),
  ];
}
export function frontBraces(s: number) {
  const { black } = colors;
  const y = s * 0.53;
  return [
    box(9.59, y - 0.06, 1.343, 0.22, 0.12, 0.038, black),
    tube(p(9.7, y, 1.36), p(8.69, y, 2.135), 0.043, black),
    tube(p(9.7, y, 1.36), p(9.58, y, 1.45), 0.059, black),
    ...frontHandrail(s),
  ];
}
