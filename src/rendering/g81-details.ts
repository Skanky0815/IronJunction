import { g81LeftEquipment } from './g81-left-equipment';
import { g81RightEquipment } from './g81-right-equipment';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G81, g81Part } from './g81-spec';
export function g81Details() {
  return [
    ...g81RightEquipment(),
    ...g81LeftEquipment(),
    ...[-1, 1].flatMap((s) => [lamp(1, s), lamp(-1, s)]),
    g81Part('handrail-supports', handrailSupports()),
    g81Part('second-cab-fitting', secondFitting()),
    g81Part('safety-valves', [
      tube(point(0.2, 0, 3.28), point(0.2, 0, 3.91), 0.065, G81.black),
      tube(point(0.2, 0, 3.85), point(0.7, 0, 3.85), 0.025, G81.black),
    ]),
    ...[-1, 1].map((s) =>
      g81Part(`nameplate:${s}`, [
        box(7.32, s * 0.835 - 0.012, 2.53, 0.68, 0.024, 0.27, G81.black),
      ]),
    ),
  ];
}
export function lamp(end: number, s: number) {
  const { x, y, z } = g81LampPosition(end, s);
  return g81Part(
    `lamp:${end}:${s}`,
    [
      box(x - 0.08, y - 0.08, 1.18, 0.16, 0.16, z - 1.31, G81.black),
      tube(point(x - 0.085, y, z), point(x + 0.085, y, z), 0.145, G81.black),
      tube(
        point(x + end * 0.085, y, z),
        point(x + end * 0.11, y, z),
        0.12,
        0xd7ded3,
      ),
      tube(point(x, y, z + 0.13), point(x, y, z + 0.23), 0.035, G81.black),
    ],
    end > 0 ? 'engine' : 'tender',
  );
}

function handrailSupports() {
  return [-1, 1].flatMap((s) =>
    [-0.1, 1.6, 3.3, 5.0, 6.45, 7.4].map((x) =>
      tube(point(x, s * 0.68, 3.0), point(x, s * 0.79, 3.0), 0.025, G81.green),
    ),
  );
}

export function g81LampPosition(end: number, side: number) {
  return point(end > 0 ? 8.35 : -8.43, side * 1.02, 1.38);
}

function secondFitting() {
  return [
    tube(point(0.55, -0.18, 3.28), point(0.55, -0.18, 3.8), 0.06, G81.black),
    tube(point(0.55, -0.18, 3.8), point(0.55, -0.18, 3.86), 0.085, G81.black),
    tube(point(0.55, -0.18, 3.86), point(0.55, -0.18, 3.89), 0.05, G81.green),
  ];
}
