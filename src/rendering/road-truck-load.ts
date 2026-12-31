import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
const dark = 0x262724,
  body = 0x51573e,
  wood = 0x94673f;
function spoke(x: number, z: number, s: number, a: number) {
  return p(x + Math.cos(a) * 0.32, s * 0.915, z + 0.43 + Math.sin(a) * 0.32);
}
function wheels(
  x: number,
  z: number,
  direction: number,
  phase: number,
  secured: boolean,
) {
  return [-1, 1].flatMap((s) => {
    const y = s * 0.89;
    const at = (a: number) => spoke(x, z, s, a + phase);
    return [
      tube(p(x, s * 0.72, z + 0.43), p(x, y, z + 0.43), 0.43, dark),
      tube(p(x, y, z + 0.43), p(x, s * 0.91, z + 0.43), 0.34, body),
      ...Array.from({ length: 5 }, (_, i) =>
        tube(
          at((i * Math.PI) / 5),
          at((i * Math.PI) / 5 + Math.PI),
          0.025,
          wood,
        ),
      ),
      tube(p(x, y, z + 0.43), p(x, s * 0.97, z + 0.43), 0.11, dark),
      ...(secured ? chocks(x, y, z, direction) : []),
    ];
  });
}
function chocks(x: number, y: number, z: number, direction: number) {
  return [
    ...[-1, 1].map((e) =>
      box(x + e * 0.39 - 0.08, y - 0.13, z, 0.16, 0.26, 0.14, wood, 'timber'),
    ),
    tube(
      p(x, y, z + 0.43),
      p(x + direction * 0.68, Math.sign(y) * 1.06, z + 0.02),
      0.023,
      dark,
    ),
  ];
}
export function roadTruck(x: number, z: number, phase = 0, secured = true) {
  return [
    box(x - 2.36, -0.66, z + 0.54, 4.72, 1.32, 0.22, dark),
    ...[-1.4, 1.4].flatMap((a) => [
      tube(p(x + a, -0.82, z + 0.43), p(x + a, 0.82, z + 0.43), 0.12, dark),
      ...wheels(x + a, z, Math.sign(a), phase, secured),
    ]),
    box(x - 2.26, -0.96, z + 0.76, 2.46, 1.92, 0.22, wood, 'timber'),
    box(x + 0.23, -0.88, z + 0.76, 0.93, 1.76, 0.7, body),
    box(x + 0.11, -0.96, z + 2.03, 1.18, 1.92, 0.09, dark),
    box(x + 1.16, -0.52, z + 0.76, 1.08, 1.04, 0.61, body),
    box(x + 2.24, -0.46, z + 0.79, 0.06, 0.92, 0.55, dark),
    box(x + 2.08, -0.68, z + 0.94, 0.08, 1.36, 0.055, dark),
    ...truckSides(x, z),
  ];
}
function truckSides(x: number, z: number) {
  return [-1, 1].flatMap((s) => [
    box(x + (s < 0 ? -2.26 : 0.14), -0.91, z + 0.98, 0.06, 1.82, 0.54, body),
    ...[0.23, 1.08].map((a) =>
      box(x + a, s * 0.84 - 0.034, z + 1.46, 0.068, 0.068, 0.57, body),
    ),
    ...[0, 1, 2].map((i) =>
      box(
        x - 2.26,
        s * 0.93 - 0.03,
        z + 0.98 + i * 0.18,
        2.46,
        0.06,
        0.168,
        body,
        'wagonWood',
      ),
    ),
    ...[-2.2, -1.13, 0.02].map((a) =>
      box(x + a, s * 0.975 - 0.022, z + 0.9, 0.065, 0.044, 0.66, dark),
    ),
    tube(
      p(x + 2.08, s * 0.65, z + 1.03),
      p(x + 2.21, s * 0.65, z + 1.03),
      0.124,
      0xbca16e,
    ),
  ]);
}
