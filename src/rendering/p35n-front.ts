import { windowReveal } from './bavarian-cab-window';
import { BAVARIAN_LOCO_PAINT as b } from './bavarian-loco-paint';
import { point as p } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { part, sides, line } from './s36-gear';
import { p35nLamp } from './p35n-gear';

const { black, green, iron, gold } = b;
const polar = (i: number, r: number, x: number) =>
  p(
    x,
    r * Math.cos((i * Math.PI) / 16),
    2.72 + r * Math.sin((i * Math.PI) / 16),
  );
function cone(i: number) {
  const at = (k: number, r: number) => polar(k, r, 7.99 - r * 0.57);
  return [
    surface(
      [at(i, 0.706), at(i + 1, 0.706), at(i + 1, 0.053), at(i, 0.053)],
      green,
      'locomotivePaint',
    ),
    tube(polar(i, 0.767, 7.555), polar(i, 0.767, 7.578), 0.018, iron),
  ];
}
function hinge(s: number) {
  const z = 2.72 + s * 0.275;
  return [
    tube(p(7.59, 0.73, z - 0.085), p(7.59, 0.73, z + 0.085), 0.043, black),
    tube(p(7.59, 0.73, z), p(7.754, 0.34, z), 0.035, iron),
    tube(p(7.754, 0.34, z), p(7.789, 0.34, z), 0.048, black),
  ];
}
export const smokeboxHandle = p(8.02, -0.23, 2.704);
export function p35nDoor() {
  return part('smokebox-door', [
    tube(p(7.518, 0, 2.72), p(7.557, 0, 2.72), 0.806, green),
    tube(p(7.557, 0, 2.72), p(7.59, 0, 2.72), 0.722, b.shadow),
    ...Array.from({ length: 32 }, (_, i) => cone(i)).flat(),
    ...Array.from({ length: 8 }, (_, i) =>
      tube(polar(4 * i, 0.742, 7.578), polar(4 * i, 0.626, 7.657), 0.032, iron),
    ),
    ...sides.flatMap(hinge),
    tube(p(7.951, 0, 2.72), p(8.019, 0, 2.72), 0.058, iron),
    tube(p(8.02, 0, 2.72), smokeboxHandle, 0.023, black),
    tube(p(7.634, -0.65, 2.72), p(7.914, -0.151, 2.72), 0.021, iron),
  ]);
}

export function brassLamp(s: number) {
  const stack = (z: number, h: number, r: number) =>
    tube(p(0, 0, z), p(0, 0, z + h), r, gold);
  return part(
    'lamp:1:' + s,
    [
      box(-0.141, -0.142, -0.29, 0.273, 0.284, 0.191, gold),
      box(-0.153, -0.155, -0.303, 0.304, 0.31, 0.033, b.lettering),
      tube(p(-0.155), p(0.115), 0.176, gold),
      tube(p(0.105), p(0.14), 0.185, b.lettering),
      tube(p(0.14), p(0.144), 0.139, 0x35312a, 'lampGlass'),
      stack(0.152, 0.18, 0.065),
      stack(0.19, 0.028, 0.084),
      stack(0.263, 0.025, 0.086),
      stack(0.333, 0.026, 0.093),
    ],
    p35nLamp(1, s),
  );
}
export function frontRails(s: number) {
  return [
    ...line(
      [
        p(7.39, s * 0.86, 2.92),
        p(7.472, s * 0.962, 2.91),
        p(7.517, s * 1.022, 2.826),
        p(7.88, s * 1.33, 1.31),
      ],
      iron,
      0.027,
    ),
    tube(p(7.38, s * 0.528, 2.123), p(8.411, s * 0.69, 1.308), 0.045, black),
    tube(p(7.7, s * 1.19, 2.055), p(7.48, s * 0.54, 2.055), 0.022, iron),
  ];
}
export function frontWindow(s: number) {
  return windowReveal((u, v, d) => p(-0.12 + d, s * 1.13 + u, 3.273 + v), {
    width: 0.235,
    height: 0.317,
    wallWidth: 0.33,
    wallHeight: 0.533,
    shape: 'oval',
  });
}
export function sideWindows(s: number) {
  return [-1.56, -0.6].flatMap((x) =>
    windowReveal((u, v, d) => p(x - s * u, s * (1.479 + d), 3.167 + v), {
      width: 0.302,
      height: 0.269,
      wallWidth: 0.48,
      wallHeight: 0.427,
      shape: 'rounded',
    }),
  );
}
