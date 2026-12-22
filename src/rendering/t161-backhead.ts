import { point as p, type Vec3 } from './modular/assembly';
import { parts } from './t161-cab-layout';
import { box, tube, surface } from './platform-primitives';
import {
  axle,
  ebony,
  iron,
  blackened,
  nickel,
  red,
  pipe,
  ring,
  upright,
} from './cab-hardware';
import { brass, copper, spokes } from './tank-cab-controls';
import { T161 } from '../shared/t161-geometry';

const steel = 0x5c6363;
function shell() {
  const at = (i: number, x: number, r: number) => {
    const a = (i * Math.PI) / 24;
    return p(x, r * Math.cos(a), T161.boilerZ + r * Math.sin(a));
  };
  const arc = Array.from({ length: 25 }, (_, i) => at(i, -2.628, 0.818));
  return [
    surface(
      [p(-2.628, -0.818, 1.596), p(-2.628, 0.818, 1.596), ...arc],
      blackened,
      'iron',
    ),
    ...Array.from({ length: 24 }, (_, i) => [
      surface(
        [arc[i], arc[i + 1], at(i + 1, -2.34, 0.818), at(i, -2.34, 0.818)],
        iron,
        'iron',
      ),
      tube(arc[i], arc[i + 1], 0.017, steel),
      axle(-2.627, at(i, 0, 0.765).y, at(i, 0, 0.765).z, 0.016, 0.019, steel),
    ]).flat(),
    ...[-1, 1].flatMap((s) => [
      box(-2.627, s * 0.783 - 0.034, 1.595, 0.286, 0.068, 1.105, iron, 'iron'),
      upright(-2.63, s * 0.815, 1.601, 1.105, 0.018, steel),
      ...Array.from({ length: 10 }, (_, i) =>
        axle(-2.627, s * 0.762, 1.671 + i * 0.103, 0.016, 0.019, steel),
      ),
    ]),
  ];
}
function door() {
  return [
    box(-2.686, -0.41, 1.614, 0.061, 0.82, 0.676, ebony, 'iron'),
    box(-2.723, -0.383, 1.665, 0.039, 0.766, 0.604, iron, 'iron'),
    axle(-2.721, 0, 1.967, 0.291, 0.043, ebony),
    ...ring(-2.766, 0, 1.967, 0.28, 0.023, steel),
    axle(-2.765, 0, 1.967, 0.24, 0.018, blackened),
    upright(-2.796, 0.309, 1.703, 0.535, 0.023, nickel),
    ...[1.848, 2.088].flatMap((z) => [
      box(-2.817, -0.161, z - 0.028, 0.034, 0.48, 0.056, steel, 'iron'),
      upright(-2.795, 0.31, z - 0.051, 0.102, 0.035, iron),
      axle(-2.817, -0.103, z, 0.018, 0.012, nickel),
    ]),
    axle(-2.73, -0.33, 1.965, 0.05, 0.108, brass),
    tube(p(-2.838, -0.33, 1.965), p(-2.838, -0.116, 1.965), 0.019, iron),
    axle(-2.836, -0.116, 1.965, 0.024, 0.118, ebony),
    ...Array.from({ length: 7 }, (_, i) =>
      axle(-2.782, (i - 3) * 0.041, 2.027, 0.013, 0.004, 0x151210),
    ),
  ];
}
function glass(s: number) {
  const y = s * 0.675;
  return [
    box(-2.665, y - 0.059, 2.454, 0.04, 0.118, 0.564, ebony),
    box(-2.672, y - 0.041, 2.48, 0.009, 0.082, 0.496, 0xf0dfbb),
    upright(-2.727, y, 2.49, 0.463, 0.021, 0xb4ccc5),
    upright(-2.727, y, 2.49, 0.259, 0.022, 0x3e888d),
    ...[-1, 1].map((t) =>
      upright(-2.745, y + t * 0.038, 2.49, 0.45, 0.005, nickel),
    ),
    ...[2.48, 2.967].flatMap((z) => [
      axle(-2.611, y, z, 0.047, 0.154, brass),
      upright(-2.73, y, z - 0.04, 0.08, 0.033, copper),
      axle(-2.766, y, z, 0.021, 0.038, nickel),
      tube(p(-2.805, y, z), p(-2.805, y - s * 0.116, z + 0.026), 0.013, red),
    ]),
    ...pipe(
      [
        p(-2.73, y, 2.46),
        p(-2.73, y, 2.362),
        p(-2.73, y + s * 0.122, 2.24),
        p(-2.73, y + s * 0.122, 1.6),
      ],
      0.014,
      copper,
    ),
  ];
}
function brake({ x, y, z }: Vec3, color: number) {
  return [
    box(x - 0.09, y - 0.099, z - 0.15, 0.183, 0.198, 0.127, color, 'iron'),
    upright(x, y, z - 0.234, 0.219, 0.073, color),
    upright(x, y, z - 0.032, 0.022, 0.09, brass),
    upright(x, y, z - 0.013, 0.066, 0.035, steel),
    upright(x, y, z + 0.045, 0.029, 0.019, nickel),
    upright(x, y, z - 0.225, 0.025, 0.08, iron),
    tube(p(x, y, z - 0.171), p(-2.436, y, z - 0.171), 0.047, iron),
    ...pipe(
      [
        p(x, y + 0.085, z - 0.095),
        p(x, y + 0.145, z - 0.095),
        p(x, y + 0.181, z - 0.167),
        p(x, y + 0.181, 1.61),
      ],
      0.019,
      copper,
    ),
  ];
}
function manifold(s: number) {
  const y = s * 0.361;
  return [
    axle(-2.619, y, 2.932, 0.088, 0.114, iron),
    axle(-2.733, y, 2.932, 0.06, 0.034, brass),
    axle(-2.761, y, 2.932, 0.021, 0.057, nickel),
    ...spokes(-2.826, y, 2.932, 0.073, brass, 5),
    ...pipe(
      [
        p(-2.693, y, 2.914),
        p(-2.693, y, 2.749),
        p(-2.693, s * 0.512, 2.568),
        p(-2.693, s * 0.512, 2.295),
        p(-2.612, s * 0.512, 2.26),
      ],
      0.023,
      copper,
    ),
    axle(-2.615, s * 0.512, 2.26, 0.038, 0.057, brass),
    upright(-2.691, y, 2.787, 0.047, 0.039, brass),
    ...feedLines(s, y),
  ];
}
function feedLines(s: number, y: number) {
  return [0, 1, 2].flatMap((i) =>
    pipe(
      [
        p(-2.654, y + s * i * 0.034, 2.933),
        p(-2.654, y + s * i * 0.034, 2.76 + i * 0.056),
        p(-2.657, s * (0.562 + i * 0.034), 2.551 + i * 0.056),
      ],
      0.008,
      steel,
    ),
  );
}
function gear() {
  const { wheel: w, regulator: r, drains: d } = parts;
  return [
    axle(-2.613, w.y, w.z, 0.096, 0.126, iron),
    axle(-2.723, w.y, w.z, 0.043, 0.26, brass),
    ...Array.from({ length: 10 }, (_, i) =>
      axle(-2.736 - i * 0.021, w.y, w.z, 0.049, 0.009, steel),
    ),
    axle(-2.621, r.y, r.z, 0.116, 0.114, iron),
    axle(-2.728, r.y, r.z, 0.082, 0.086, brass),
    axle(-2.814, r.y, r.z, 0.056, 0.085, steel),
    axle(-2.898, r.y, r.z, 0.029, 0.016, nickel),
    axle(-2.624, d.y, d.z, 0.043, 0.288, iron),
    upright(-2.855, d.y, 1.595, 0.16, 0.027, iron),
    box(-2.722, -0.223, 2.299, 0.099, 0.446, 0.108, brass),
    box(-2.726, -0.214, 2.308, 0.007, 0.428, 0.09, ebony),
    ...[-1, 1].map((s) => axle(-2.734, s * 0.199, 2.35, 0.009, 0.006, nickel)),
  ];
}
export function backhead(color: number) {
  return [
    ...shell(),
    ...door(),
    ...gear(),
    ...[-1, 1].flatMap((s) => [...glass(s), ...manifold(s)]),
    ...brake(parts.trainValve, color),
    ...brake(parts.locoValve, color),
    tube(parts.trainValve, parts.locoValve, 0.032, iron),
    upright(parts.locoValve.x, parts.locoValve.y, 1.602, 0.718, 0.052, iron),
    ...pipe(
      [
        p(-2.716, 0.46, 3.239),
        p(-2.7, 0.593, 3.132),
        p(-2.7, 0.835, 3.017),
        p(-2.7, 0.896, 2.744),
        p(-2.812, 1.045, 2.745),
      ],
      0.019,
      copper,
    ),
  ];
}
