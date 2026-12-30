import { G72 } from '../shared/g9-geometry';
import { G81 as c } from './g81-spec';
import { point as p, type Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { flutedRod } from './p8-running-gear';

const slope = 1 / 20;
const axis = (x: number, s: number) =>
  p(x, s * 1.15, G72.radius + (x - G72.drivers[1]) * slope);

export function compoundCylinder(s: number) {
  const r = (s < 0 ? 0.75 : 0.53) / 2 + 0.076;
  const at = (x: number) => axis(x, s);
  return [
    tube(at(6.745), at(7.687), r, c.green),
    tube(at(6.67), at(6.73), r * 0.73, c.black),
    tube(at(6.58), at(6.67), 0.11, c.black),
    ...[6.71, 7.67].map((x) => tube(at(x), at(x + 0.055), r + 0.012, c.black)),
    tube(at(7.725), at(7.77), r * 0.7, c.black),
    tube(at(7.77), at(7.825), r * 0.36, c.black),
    tube(at(7.825), at(7.94), 0.073, c.black),
    tube(at(7.94), at(7.965), 0.084, c.black),
    box(6.85, s * 0.98 - 0.275, 0.92, 0.72, 0.55, 0.4, c.black),
    ...Array.from({ length: 10 }, (_, i) => {
      const a = (i * Math.PI) / 5,
        y = s * 1.15 + r * 0.84 * Math.cos(a),
        z = at(7.725).z + r * 0.84 * Math.sin(a);
      return tube(p(7.695, y, z), p(7.755, y, z), 0.02, c.black);
    }),
  ];
}
export function compoundGuide(s: number) {
  const at = (x: number, h: number) => ({ ...axis(x, s), z: axis(x, s).z + h });
  return [
    ...[-0.168, 0.168].map((h) =>
      tube(at(5.2, h), at(6.8, h), 0.034, c.gearSteel),
    ),
    box(5.18, s * 1.15 - 0.05, 0.51, 0.08, 0.1, 0.81, c.red),
  ];
}
export function compoundRod(pin: Vec3, s: number) {
  const d = pin.z - axis(pin.x, s).z;
  const k = 1 + slope ** 2;
  const dx = (slope * d + Math.sqrt(2.64 ** 2 * k - d * d)) / k;
  const cross = axis(pin.x + dx, s);
  const pivot = { ...pin, y: cross.y };
  return [
    tube(pin, pivot, 0.078, c.gearSteel),
    ...flutedRod(pivot, cross, s, 0.055, c.gearSteel),
    box(
      cross.x - 0.13,
      cross.y - 0.054,
      cross.z - 0.143,
      0.26,
      0.108,
      0.286,
      c.gearSteel,
    ),
    tube(
      { ...cross, y: cross.y + s * 0.054 },
      { ...cross, y: cross.y + s * 0.08 },
      0.065,
      c.black,
    ),
    tube(cross, axis(6.79, s), 0.043, c.gearSteel),
  ];
}
