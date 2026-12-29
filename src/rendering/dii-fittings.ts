import { DII as g } from '../shared/dii-geometry';
import { point as p } from './modular/assembly';
import { part, sides } from './r33-gear';
import { box, surface, tube } from './platform-primitives';
import { BAVARIAN_LOCO_PAINT as c } from './bavarian-loco-paint';
const { black, green, shadow, iron, gold } = c;
function funnel() {
  const at = (i: number, r: number, z: number) =>
    p(
      g.chimney.x + r * Math.cos((i * Math.PI) / 10),
      r * Math.sin((i * Math.PI) / 10),
      z,
    );
  const flare = (r: number, z: number, w: number, h: number) =>
    Array.from({ length: 20 }, (_, i) =>
      surface(
        [at(i, r, z), at(i + 1, r, z), at(i + 1, w, h), at(i, w, h)],
        black,
      ),
    );
  return [
    ...flare(0.315, 2.973, 0.168, 3.157),
    ...flare(0.168, 3.157, 0.23, g.chimney.z),
  ];
}
function safety() {
  return [
    tube(p(1.47, 0, 3.79), p(1.47, 0, 3.966), 0.091, black),
    box(0.784, -0.059, 3.933, 0.74, 0.118, 0.053, iron),
    ...sides.map((s) =>
      tube(p(0.826, s * 0.048, 3.98), p(0.873, s * 0.048, 3.437), 0.018, black),
    ),
    tube(p(0.873, 0, 3.437), p(0.873, 0, 3.112), 0.066, iron),
    tube(p(0.873, 0, 3.127), p(0.873, 0, 2.989), 0.022, black),
  ];
}
export function fittings() {
  const pot = (x: number, z: number, h: number, r: number, color: number) =>
    tube(p(x, 0, z), p(x, 0, h), r, color);
  const x = g.chimney.x;
  return part('fittings', [
    ...funnel(),
    pot(x, 4.031, 4.065, 0.244, black),
    pot(x, 4.065, 4.067, 0.207, 0x101010),
    pot(0.23, 2.93, 3.392, 0.285, green),
    pot(0.23, 3.385, g.sand.z, 0.3, shadow),
    pot(1.47, 2.91, 3.057, 0.412, shadow),
    pot(1.47, 3.052, 3.762, 0.35, green),
    pot(1.47, 3.754, 3.812, 0.367, shadow),
    pot(1.47, 3.809, 3.84, 0.298, green),
    ...safety(),
  ]);
}
export function diiLamp(end: number, k: number) {
  const { x, y, z } = k === 0 ? g.topLamp : g.lamp(end, k);
  const at = (h: number) => p(x, y, z + h);
  return part(k === 0 ? 'lamp:top' : 'lamp:' + end + ':' + k, [
    box(x - 0.087, y - 0.087, z - 0.37, 0.174, 0.174, 0.293, black),
    tube(p(x - 0.098, y, z), p(x + 0.098, y, z), 0.132, green),
    tube(p(x + end * 0.092, y, z), p(x + end * 0.11, y, z), 0.109, c.steel),
    tube(
      p(x + end * 0.11, y, z),
      p(x + end * 0.114, y, z),
      0.081,
      c.lamp,
      'lampGlass',
    ),
    tube(at(0.123), at(0.185), 0.063, gold),
    ...sides.map((s) =>
      tube(
        p(x, y + s * 0.064, z + 0.134),
        p(x, y + s * 0.04, z + 0.271),
        0.015,
        gold,
      ),
    ),
    tube(p(x, y - 0.04, z + 0.271), p(x, y + 0.04, z + 0.271), 0.015, gold),
  ]);
}
export function diiCylinder(s: number) {
  const y = s * 1.1,
    x = g.cylinder.x;
  return part('cylinder:' + s, [
    tube(p(x - 0.45, y, 0.62), p(x + 0.45, y, 0.62), 0.325, black),
    ...sides.map((k) =>
      tube(p(x + k * 0.422, y, 0.62), p(x + k * 0.465, y, 0.62), 0.338, iron),
    ),
    tube(p(x + 0.465, y, 0.62), p(x + 0.513, y, 0.62), 0.254, gold),
    tube(p(x + 0.513, y, 0.62), p(x + 0.577, y, 0.62), 0.082, c.lettering),
    box(x - 0.424, y - 0.24, 0.776, 0.848, 0.48, 0.452, black),
    surface(
      [
        p(x - 0.422, s * 1.42, 0.823),
        p(x + 0.422, s * 1.42, 0.823),
        p(x + 0.422, s * 1.2, 1.362),
        p(x - 0.422, s * 1.2, 1.362),
      ],
      green,
    ),
    ...[0.493, 0.747].map((z) =>
      tube(p(1.19, y, z), p(2.57, y, z), 0.034, c.steel),
    ),
    tube(p(1.19, y, 0.46), p(1.19, y, 1.4), 0.036, black),
    tube(p(2.37, y, 0.62), p(2.55, y, 0.62), 0.075, black),
    tube(p(2.38, s * 1.19, 1.035), p(2.58, s * 1.19, 1.035), 0.057, black),
  ]);
}
