import { flatRod } from './flat-rod';
import {
  point as p,
  transform,
  type Part,
  type Vec3,
} from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';
import { t11Wheel } from './t11-wheel';
import { t11Phase } from './t11-kinematics';
import type { T11Motion } from './t11-motion';

const { axles, radius, pivot } = cityLayouts.t15;
const { darkRed, red, gearSteel, black } = T11;
const turn = (v: Vec3, a: number) =>
  transform(p(v.x - pivot, v.y, v.z), p(pivot), a);
const rod = (a: Vec3, b: Vec3, r = 0.052) => flatRod(a, b, r, gearSteel);
const boss = (v: Vec3, s: number) => [
  tube(p(v.x, s * 0.845, v.z), p(v.x, s * 1.155, v.z), 0.098, gearSteel),
  tube(p(v.x, s * 1.155, v.z), p(v.x, s * 1.18, v.z), 0.056, black),
];
function wheels(s: number, rotation: number, joint: number) {
  return axles.flatMap((x, i) =>
    t11Wheel(x, radius, s, true, rotation, true, i === 2).map((q) => {
      const yaw = i < 2 ? joint : 0;
      return {
        ...q,
        base: q.id,
        id: q.id.replace('t11:', 't11:hagans:'),
        yaw,
        origin: turn(q.origin, yaw),
      };
    }),
  );
}
function truck(joint: number) {
  return {
    ...t11Part(
      'hagans:truck',
      [
        ...[-1, 1].map((s) =>
          box(-4.3, s * 0.56 - 0.065, 0.45, 4.27, 0.13, 0.69, darkRed),
        ),
        ...axles
          .slice(0, 2)
          .map((x) =>
            tube(
              p(x - pivot, -0.79, radius),
              p(x - pivot, 0.79, radius),
              0.106,
              red,
            ),
          ),
        box(-0.2, -0.56, 0.88, 0.33, 1.12, 0.22, red),
        tube(p(0, 0, 0.55), p(0, 0, 1.4), 0.12, black),
      ],
      p(pivot),
    ),
    yaw: joint,
  };
}
function crosshead(pin: Vec3) {
  return pin.x + Math.sqrt(2.59 ** 2 - (pin.z - 0.65) ** 2);
}
function drive(s: number, pin: Vec3) {
  const y = s * 1.115,
    x = crosshead(pin),
    cross = p(x, y, 0.65);
  return [
    rod(p(pin.x, y, pin.z), cross, 0.061),
    tube(cross, p(4.05, y, 0.65), 0.044, gearSteel),
    box(x - 0.125, y - 0.085, 0.54, 0.25, 0.17, 0.22, gearSteel),
    tube(p(x, y, 0.65), p(x, s * 1.41, 0.65), 0.062, black),
  ];
}
function transfer(s: number, back: Vec3, crossX: number) {
  const y = s * 1.34,
    dx = crossX - 3.295;
  const fulcrum = p(pivot, y, 1.13),
    rise = Math.sqrt(0.58 ** 2 - dx ** 2);
  const lower = p(pivot + dx, y, 1.13 - rise);
  const upper = p(pivot - dx, y, 1.13 + rise);
  const head = p(crossX, y, 0.65),
    bell = p(3.295 - dx, y, 0.65 + 2 * rise);
  const hinge = p(3.295, y, 1.2);
  return [
    rod(lower, upper, 0.068),
    rod(lower, back),
    rod(upper, bell, 0.046),
    rod(bell, hinge, 0.062),
    rod(hinge, head, 0.062),
    rod(hinge, p(4.3, s * 1.17, 1.18), 0.046),
    rod(fulcrum, p(pivot, s * 1.1, 1.13), 0.065),
    ...[upper, lower, fulcrum, bell, hinge].flatMap((v) => [
      tube(p(v.x, s * 1.25, v.z), p(v.x, s * 1.41, v.z), 0.077, gearSteel),
      tube(p(v.x, s * 1.41, v.z), p(v.x, s * 1.43, v.z), 0.041, black),
    ]),
  ];
}
function linkage(s: number, rotation: number, joint: number) {
  const phase = t11Phase(s, rotation);
  const pins = axles.map((x) =>
    p(x + 0.315 * Math.cos(phase), s * 1.01, radius + 0.315 * Math.sin(phase)),
  );
  const [a, b, c, d, e] = pins;
  const truckRods = t11Part('hagans:coupling:' + s, [
    rod(a, b),
    ...boss(a, s),
    ...boss(b, s),
  ]);

  return [
    { ...truckRods, yaw: joint, origin: turn(p(), joint) },
    t11Part('hagans:linkage:' + s, [
      rod(c, d),
      rod(d, e),
      ...[c, d, e].flatMap((v) => boss(v, s)),
      ...drive(s, c),
      ...transfer(s, turn(p(a.x, s * 1.17, a.z), joint), crosshead(c)),
    ]),
  ];
}
export function hagansGear({ rotation, joint = 0 }: T11Motion): Part[] {
  return [
    truck(joint),
    ...[-1, 1].flatMap((s) => [
      ...wheels(s, rotation, joint),
      ...linkage(s, rotation, joint),
    ]),
  ];
}
