import { G2 as g } from '../shared/s1-geometry';
import { G3 as c, g3Part } from './g3-spec';
import { point } from './modular/assembly';
import { flatRod } from './flat-rod';
import { tube, box } from './platform-primitives';
import { g81Phase } from './g81-motion-points';
import { axles } from './g3-wheels';

export function marschRunningGear() {
  const x = g.trailing;
  return [
    ...axles([x], g.trailingRadius),
    box(g.joint, -1.34, 1.19, 0.097, 2.68, 0.04, c.black),
    ...[-1, 1].flatMap(trailingSide),
  ];
}

function trailingSpring(s: number) {
  const x = g.trailing;
  return [
    ...[0, 1, 2].map((i) =>
      box(
        x - 0.5 + i * 0.06,
        s * 0.56 - 0.06,
        0.34 - i * 0.041,
        1 - i * 0.12,
        0.12,
        0.038,
        c.red,
      ),
    ),
    ...[-1, 1].map((d) =>
      box(x + d * 0.45 - 0.03, s * 0.56 - 0.04, 0.32, 0.06, 0.08, 0.42, c.red),
    ),
  ];
}

function trailingSide(s: number) {
  const x = g.trailing;
  return [
    box(x - 0.17, s * 0.54 - 0.075, 0.39, 0.34, 0.15, 0.44, c.red),
    ...trailingSpring(s),
    flatRod(
      point(x, s * 0.48, 0.55),
      point(1.05, s * 0.48, 0.95),
      0.066,
      c.darkRed,
    ),
    box(4.21, s * 1.14 - 0.045, 0.67, 0.06, 0.09, 0.65, c.red),
    box(4.06, s * 1.17 - 0.15, 1.1, 0.06, 0.3, 0.22, c.red),
    flatRod(
      point(-1.04, s * 0.96, 1.1),
      point(-0.43, s * 0.96, 0.61),
      0.065,
      c.red,
    ),
    box(-0.48, s * 0.96 - 0.05, 0.48, 0.07, 0.1, 0.67, c.red),
    box(0.94, s * 0.58 - 0.04, 0.34, 0.91, 0.08, 0.33, c.darkRed),
    box(1.63, s * 0.94 - 0.04, 0.4, 0.08, 0.08, 0.8, c.red),
  ];
}

export function marschValveGear(s: number, rotation: number) {
  const a = g81Phase(s, rotation) + Math.PI / 2;
  const p = (x: number, z: number) => point(x, s * 1.295, z);
  const x = g.drivers[0],
    z = g.radius;
  const pin = p(x + 0.126 * Math.cos(a), z + 0.126 * Math.sin(a));
  const travel = pin.x - x;
  const foot = p(4.09 + travel, 0.73),
    head = p(4.09 - 0.45 * travel, 1.31);
  const valve = p(5.69 - 0.45 * travel, 1.12);
  return g3Part('eccentric:' + s, [
    tube(point(x, s * 0.84, z), p(x, z), 0.075, c.red),
    flatRod(p(x, z), pin, 0.045, c.gearSteel),
    flatRod(pin, foot, 0.028, c.gearSteel),
    flatRod(foot, head, 0.035, c.gearSteel),
    flatRod(head, valve, 0.026, c.gearSteel),
    tube(p(4.09, 1.13), point(4.09, s * 1.18, 1.13), 0.044, c.darkRed),
    ...[pin, foot, head, valve].map((q) =>
      tube(
        { ...q, y: q.y - 0.046 },
        { ...q, y: q.y + 0.046 },
        0.048,
        c.gearSteel,
      ),
    ),
  ]);
}
