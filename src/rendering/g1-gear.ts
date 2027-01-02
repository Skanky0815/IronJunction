import { G1 } from '../shared/s1-geometry';
import { G3 as c, g3Part } from './g3-spec';
import { point } from './modular/assembly';
import { flatRod } from './flat-rod';
import { tube } from './platform-primitives';
import { g81Phase } from './g81-motion-points';

function pivotPin(a: ReturnType<typeof point>) {
  return tube(
    { ...a, y: a.y - 0.039 },
    { ...a, y: a.y + 0.039 },
    0.052,
    c.gearSteel,
  );
}

export function ostbahnGear(s: number, rotation: number) {
  const angle = g81Phase(s, rotation) + Math.PI / 2;
  const p = (x: number, z: number) => point(x, s * 1.387, z);
  const pin = p(
    G1.drivers[0] + 0.098 * Math.cos(angle),
    G1.radius + 0.098 * Math.sin(angle),
  );
  const swing = 0.098 * Math.cos(angle);
  const pivot = p(2.96, 1.21),
    foot = p(2.96 + swing, 0.74),
    head = p(2.96 - 0.47 * swing, 1.43);
  return g3Part('eccentric:' + s, [
    tube(point(0.94, s * 0.835, 0.675), p(0.94, 0.675), 0.073, c.red),
    flatRod(p(0.94, 0.675), pin, 0.045, c.gearSteel),
    flatRod(pin, foot, 0.029, c.gearSteel),
    flatRod(foot, head, 0.039, c.gearSteel),
    tube(pivot, point(2.96, s * 1.29, 1.21), 0.045, c.black),
    flatRod(head, p(4.86 + swing, 1.055), 0.024, c.gearSteel),
    tube(
      p(4.86 + swing, 1.055),
      point(4.86 + swing, s * 1.32, 1.055),
      0.038,
      c.black,
    ),
    ...[pin, foot, pivot, head].map(pivotPin),
  ]);
}
