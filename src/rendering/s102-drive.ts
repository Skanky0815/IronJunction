import { P10, S102 } from '../shared/s3-geometry';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { g81Phase } from './g81-motion-points';
import { flutedRod } from './p8-running-gear';
import { flatRod } from './flat-rod';
const axis = (x: number) => p(x, 0, 1.42);
function insideCylinder(dx: number, g: typeof S102) {
  const height = g.radius;
  return g3Part(
    'inside-cylinder',
    [
      tube(axis(6.96), axis(7.85), 0.32, c.black),
      ...(g === P10 ? [] : cylinderExtension()),
      ...[-1, 1].map((s) =>
        box(5.36, s * 0.13 - 0.027, 1.36, 1.64, 0.054, 0.12, c.gearSteel),
      ),
      ...[-1, 1].map((s) =>
        tube(
          p(7.72, s * 1.155, height),
          p(8.56, s * 1.155, height),
          0.052,
          c.black,
        ),
      ),
    ],
    'engine',
    p(dx),
  );
}
function cylinderExtension() {
  return [
    tube(axis(7.85), axis(8.99), 0.095, c.black),
    tube(axis(8.99), axis(9.26), 0.194, c.black),
    tube(axis(9.26), axis(9.31), 0.14, c.black),
    tube(axis(9.31), axis(9.46), 0.061, c.gearSteel),
  ];
}
export function drillingGear(rotation: number, moving: boolean, g = S102) {
  const dx = g.cylinder.x - S102.cylinder.x;
  const a = g81Phase(1, rotation - 1.86) - (2 * Math.PI) / 3;
  const axle = p(g.drivers[g.drive], 0, g.radius);
  const pin = p(
    axle.x + (g.stroke / 2) * Math.cos(a),
    0,
    axle.z + (g.stroke / 2) * Math.sin(a),
  );
  const shoe = axis(
    pin.x +
      Math.sqrt(
        (2.07 + dx + S102.drivers[S102.drive] - axle.x) ** 2 -
          (pin.z - 1.42) ** 2,
      ),
  );
  return [
    ...(moving ? [] : [insideCylinder(dx, g)]),
    g3Part('connecting-rod:inside', [
      flatRod(axle, pin, 0.125, c.darkRed),
      ...flutedRod(pin, shoe, 1, 0.086, c.gearSteel),
      box(shoe.x - 0.11, -0.09, 1.34, 0.22, 0.18, 0.16, c.motion),
      tube(shoe, axis(7.02 + dx), 0.043, c.gearSteel),
    ]),
  ];
}
