import { G81 as c, g81Part } from './g81-spec';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { apron, door } from './g80-details';
import { G10L as g } from '../shared/g10l-geometry';

export function g81Fittings() {
  return [
    g81Part('cab-vent', [
      box(-1.68, -0.46, 3.71, 1.08, 0.92, 0.17, c.roof),
      box(-1.73, -0.51, 3.88, 1.18, 1.02, 0.045, c.black),
    ]),
    g81Part('door-hardware', door()),
    ...[-1, 1].flatMap((s) => [
      g81Part('apron:' + s, apron(s)),
      g81Part('cab-entry:' + s, [
        box(-2.45, s * 1.28 - 0.04, 1.11, 2.27, 0.08, 0.12, c.red),
        tube(
          p(-2.02, s * 1.29, 1.22),
          p(-2.02, s * 1.29, 2.55),
          0.024,
          c.greenLight,
        ),
        tube(
          p(-2.02, s * 1.29, 2.55),
          p(-1.91, s * 1.29, 2.55),
          0.024,
          c.greenLight,
        ),
      ]),
    ]),
  ];
}

export function sandLine(
  s: number,
  x: number,
  drop: number,
  z: number,
  r: number,
) {
  const at = (a: number, y: number, h: number) => p(a, s * y, h);
  const path = [
    at(x, 0.32, z + r + 0.15),
    at(x, r * 0.79, z + r * 0.84),
    at(x, r + 0.045, z + 0.28),
    at(x, 0.94, z - 0.26),
    at(drop, 0.94, 1.48),
    at(drop, 0.94, 0.33),
    at(drop - 0.09, 0.75, 0.15),
  ];
  return path.slice(1).map((b, i) => tube(path[i], b, 0.022, c.green));
}

function tank(s: number) {
  const at = (x: number) => p(x, s * 1.01, 1.13);
  return [
    tube(at(-2.15), at(-0.88), 0.247, c.red),
    ...[-1.99, -1.08].flatMap((x) => [
      tube(at(x - 0.023), at(x + 0.023), 0.26, c.darkRed),
      box(x - 0.04, s * 1.01 - 0.045, 1.36, 0.08, 0.09, 0.17, c.darkRed),
    ]),
  ];
}

export function g10Fittings() {
  return [
    g81Part('door-hardware', door(), 'engine', p(0.026, 0, 0.17)),
    ...[-1, 1].flatMap((s) => [
      g81Part('underfloor-tank:' + s, tank(s)),
      g81Part(
        'sand-line:' + s,
        sandLine(s, g.sand.x, (g.axles[2] + g.axles[3]) / 2, 2.67, 0.81),
      ),
    ]),
  ];
}
