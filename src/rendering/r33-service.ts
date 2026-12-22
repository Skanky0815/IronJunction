import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { tiltT11Part } from './t11-hinge';
import { BAVARIAN_LOCO_PAINT as c } from './bavarian-loco-paint';
import { part, sides } from './r33-gear';
import { cap } from './dxi-model';
import { sand, water, coalHinge, coalDepth } from './r33-points';

function coalBox(s: number) {
  const at = coalHinge(s);
  return part(
    'coal-box:' + s,
    [
      box(0, -0.23, -0.043, coalDepth, 0.46, 0.018, c.coal, 'cabMetal'),
      ...sides.flatMap((k) => [
        box(0, k * 0.23 - 0.012, -0.05, coalDepth, 0.024, 0.05, c.black),
        box(
          k > 0 ? coalDepth - 0.02 : 0,
          -0.22,
          -0.05,
          0.02,
          0.44,
          0.05,
          c.black,
        ),
        tube(p(0, k * 0.15 - 0.047), p(0, k * 0.15 + 0.047), 0.024, c.black),
      ]),
    ],
    at,
  );
}
function coalLid(s: number, value: number) {
  const x = coalDepth - 0.09;
  return tiltT11Part(
    part(
      'hatch:coal:' + s,
      [
        box(0, -0.242, 0, coalDepth, 0.484, 0.027, c.black, 'cabMetal'),
        tube(p(x, -0.085, 0.07), p(x, 0.085, 0.07), 0.016, c.black),
        ...sides.map((k) =>
          tube(p(x, k * 0.085, 0.024), p(x, k * 0.085, 0.07), 0.016, c.black),
        ),
      ],
      coalHinge(s),
    ),
    'y',
    -value * 1.48,
  );
}
export function r33Lids(m: { water: number; sand: number; coal: number }) {
  return [
    cap('sand', sand, 0.214, m.sand, part),
    ...sides.flatMap((s) => [
      cap('water:' + s, water(s), 0.195, m.water, part),
      coalBox(s),
      coalLid(s, m.coal),
    ]),
  ];
}
