import { G54 as g, G43 } from '../shared/s1-geometry';
import { G3 as c, g3Part } from './g3-spec';
import { point } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { goodsPoints } from './g51-motion';
import { flatRod } from './flat-rod';
import { ruhrBand } from './p1-lining';
import { axles } from './g3-wheels';
import { ends } from './g3-frame';
import { driverSprings } from './s1-frame';
import { g81Phase } from './g81-motion-points';

export function outsideGear(
  s: number,
  rotation: number,
  gear: typeof g | typeof G43,
) {
  const offset = gear === G43 ? 1.08 : 0;
  const { drive, shoe } = goodsPoints(s, rotation, gear);
  const a = g81Phase(s, rotation) + Math.PI / 2;
  const at = (x: number, z: number) => point(x, s * 1.257, z);
  const x = gear.drivers[1] + 0.12 * Math.cos(a);
  const crank = at(x, gear.radius + 0.12 * Math.sin(a));
  const link = at(2.94 + offset + 0.115 * Math.cos(a), 0.94);
  const stem = at(4.22 + offset + 0.075 * Math.cos(a), 1.18);
  const foot = at(stem.x + 0.15 * (shoe.x - 3.875 - offset), 0.47);
  const pin = at(drive.x, drive.z);
  return g3Part('eccentric:' + s, [
    tube(drive, pin, 0.055, c.red),
    flatRod(pin, crank, 0.044, c.gearSteel),
    flatRod(crank, link, 0.025, c.gearSteel),
    flatRod(link, at(2.94 + offset, gear === G43 ? G43.deck : 1.43), 0.042, c.red),
    flatRod(link, stem, 0.026, c.gearSteel),
    flatRod(stem, foot, 0.029, c.gearSteel),
    tube(shoe, at(shoe.x, shoe.z), 0.04, c.red),
    flatRod(at(shoe.x, shoe.z), foot, 0.026, c.gearSteel),
    tube(stem, at(4.77 + offset, 1.18), 0.032, c.gearSteel),
  ]);
}

function cylinder(s: number) {
  const r = g.cylinders[s > 0 ? 0 : 1] / 2 + 0.073;
  const at = (x: number) => point(x, s * 1.14, g.radius);
  const y = s * 1.14;
  return g3Part('cylinder:' + s, [
    tube(at(4.45), at(5.35), r, c.green),
    ...[4.47, 5.29].flatMap((x) => ruhrBand(at, x, r + 0.009)),
    tube(at(4.39), at(4.45), r * 0.86, c.black),
    tube(at(5.35), at(5.43), r * 0.86, c.black),
    tube(at(5.43), at(5.53), 0.102, c.black),
    tube(at(5.53), at(5.94), 0.04, c.gearSteel),
    tube(at(4.98), { ...g.cylinder, y }, 0.03, c.brass),
    box(4.49, y - 0.246, 0.83, 0.82, 0.492, 0.55, c.green),
    box(4.46, y - 0.263, 1.35, 0.88, 0.526, 0.06, c.black),
  ]);
}

function truck(s: number) {
  const y = s * 0.54;
  const at = (x: number, z: number) => point(x, y, z);
  return [
    box(g.leading - 0.16, y - 0.07, 0.35, 0.32, 0.14, 0.38, c.red),
    flatRod(at(g.leading, 0.5), at(5.1, 0.7), 0.083, c.red),
    flatRod(at(5.1, 0.7), at(g.drivers[2], g.radius), 0.063, c.darkRed),
    tube(at(5.1, 0.58), at(5.1, 1.1), 0.09, c.red),
    box(5.35, y - 0.06, 0.78, g.front - 5.35, 0.12, 0.35, c.red),
    box(7.14, s * 0.79 - 0.045, 0.12, 0.09, 0.09, 0.94, c.red),
    box(7.14, s * 0.79 - 0.045, 0.94, 0.3, 0.09, 0.1, c.red),
  ];
}

function side(s: number) {
  const y = s * 1.14;
  return [
    box(g.joint, s * 0.55 - 0.06, 0.62, 5.46 - g.joint, 0.12, 0.482, c.red),
    box(0.126, s * 0.55 - 0.06, 1.102, 5.334, 0.12, 0.088, c.red),
    ...driverSprings(s, g),
    ...truck(s),
    ...g.drivers.flatMap((x) => [
      box(x + 0.696, s * 0.8 - 0.07, 0.51, 0.086, 0.14, 0.31, c.red),
      flatRod(
        point(x + 0.74, s * 0.88, 0.32),
        point(x + 0.79, s * 0.88, 1.19),
        0.029,
        c.red,
      ),
    ]),
    flatRod(
      point(g.drivers[0] + 0.74, s * 0.88, 0.32),
      point(g.drivers[2] + 0.74, s * 0.88, 0.32),
      0.026,
      c.red,
    ),
    box(3.28, y - 0.045, 0.53, 0.09, 0.09, 1.01, c.red),
    ...[0.55, 0.765].map((z) =>
      box(3.3, y - 0.055, z, 1.16, 0.11, 0.035, c.gearSteel),
    ),
    box(2.88, s * 1.18 - 0.08, 1.38, 0.13, 0.17, 0.175, c.red),
    ...toolbox(s),
  ];
}
function toolbox(s: number) {
  const section = (x: number) => [
    point(x, s * 0.515, 1.68),
    point(x, s * 1.305, 1.68),
    point(x, s * 1.305, g.boilerZ - 0.1),
    point(x, s * 0.645, g.boilerZ + 0.05),
  ];
  const back = section(4.84),
    front = section(6.58);
  const face = (points: ReturnType<typeof point>[]) =>
    surface(s > 0 ? points : points.reverse(), c.black);
  return [
    face([...back].reverse()),
    face([...front]),
    ...[1, 2, 3].map((i) => {
      const j = (i + 1) % 4;
      return face([back[i], back[j], front[j], front[i]]);
    }),
  ];
}

export function compoundFrame() {
  return [
    g3Part('frame', [
      ...axles(g.drivers, g.radius),
      ...axles([g.leading], g.leadingRadius),
      ...[-1, 1].flatMap(side),
      box(g.joint, -0.5, 0.84, 1.5, 1, 0.262, c.darkRed),
      box(4.48, -0.64, 0.88, 0.85, 1.28, 0.36, c.red),
      box(5.38, -0.65, 1.12, g.front - 5.39, 1.3, 0.07, c.black),
    ]),
    ...[-1, 1].map(cylinder),
    ...ends(1, g.front),
    ...ends(-1, g.rear, 0.65),
  ];
}
