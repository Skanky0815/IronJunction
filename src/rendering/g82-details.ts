import { G81 as c, g81Part } from './g81-spec';
import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { door } from './g80-details';

export function frontDeck() {
  const corner = (s: number) => [
    p(6.76, s * 0.86, 1.18),
    p(8.17, s * 0.86, 1.18),
    p(7.46, s * 0.86, 1.91),
    p(7.46, s * 0.86, 2.14),
    p(6.76, s * 0.86, 2.14),
  ];
  const a = corner(-1),
    b = corner(1);
  return g81Part('front-lamp-sheet', [
    surface(a, c.black),
    surface([...b].reverse(), c.black),
    ...[1, 2, 3].map((i) => surface([a[i], b[i], b[i + 1], a[i + 1]], c.black)),
    ...[-1, 1].flatMap(frontSteps),
  ]);
}
function frontSteps(s: number) {
  const y = s * 1.02;
  return [
    box(6.87, y - 0.2, 2.126, 0.66, 0.4, 0.06, c.black),
    box(7.4, y - 0.13, 1.83, 0.39, 0.26, 0.042, c.black),
    box(7.69, y - 0.13, 1.54, 0.34, 0.26, 0.042, c.black),
    tube(p(7.42, y, 2.14), p(7.42, y, 1.83), 0.028, c.black),
    tube(p(7.72, y, 1.83), p(7.72, y, 1.54), 0.028, c.black),
    tube(p(8.16, y, 1.18), p(8.16, y, 1.63), 0.021, c.black),
    tube(p(8.35, y, 1.61), p(8.35, y, 1.72), 0.04, c.black),
    tube(p(8.35, y, 1.72), p(8.35, y, 1.76), 0.062, c.black),
  ];
}
export function smokeBox(withLamp = true) {
  return g81Part('smokebox', [
    tube(p(5.77, 0, 2.96), p(7.98, 0, 2.96), 0.93, c.black),
    box(6.12, -0.53, 1.28, withLamp ? 1.51 : 1.25, 1.06, 1.02, c.black),
    tube(p(7.94, 0, 2.96), p(7.99, 0, 2.96), 0.953, c.black),
    box(6.09, -0.24, 3.85, 0.48, 0.48, 0.06, c.black),
    ...(withLamp
      ? [
          tube(p(8.22, 0, 3.8), p(8.22, 0, 3.94), 0.045, c.black),
          box(7.95, -0.055, 3.75, 0.27, 0.11, 0.05, c.black),
          tube(p(8.13, 0, 3.68), p(8.32, 0, 3.68), 0.128, c.black),
          tube(p(8.32, 0, 3.68), p(8.34, 0, 3.68), 0.098, 0xd7ded3),
        ]
      : []),
  ]);
}
export function smokeDoor(shapes: Parameters<typeof g81Part>[1]) {
  return g81Part(
    'smokebox-door',
    [
      ...shapes,
      ...door(false),
      ...[-1, 1].map((s) =>
        tube(
          p(8.09, 0.61, 2.5 + s * 0.3),
          p(8.09, -0.19, 2.5 + s * 0.3),
          0.022,
          c.black,
        ),
      ),
    ],
    'engine',
    p(0, 0, 0.46),
  );
}
export function chimney() {
  return g81Part('chimney', [
    tube(p(7, 0, 3.81), p(7, 0, 3.94), 0.303, c.black),
    tube(p(7, 0, 3.94), p(7, 0, 4.405), 0.243, c.black),
    ...[4.13, 4.39].map((z) =>
      tube(p(7, 0, z), p(7, 0, z + 0.045), 0.268, c.black),
    ),
  ]);
}
export function cylinder(s: number) {
  const y = s * 1.11;
  return g81Part('cylinder:' + s, [
    tube(p(5.79, y, 0.76), p(6.78, y, 0.76), 0.424, c.black),
    ...[5.755, 6.74].flatMap((x) => [
      tube(p(x, y, 0.76), p(x + 0.075, y, 0.76), 0.443, c.black),
      tube(p(x, y, 1.32), p(x + 0.075, y, 1.32), 0.198, c.black),
    ]),
    box(5.8, y - 0.34, 0.76, 0.95, 0.68, 0.59, c.black),
    tube(p(5.81, y, 1.35), p(6.76, y, 1.35), 0.215, c.black),
    tube(p(6.81, y, 0.76), p(7.03, y, 0.76), 0.118, c.black),
    tube(p(7.03, y, 0.76), p(8.04, y, 0.76), 0.048, c.gearSteel),
    tube(p(7.02, y, 0.76), p(7.17, y, 0.76), 0.076, c.black),
    tube(p(6.82, y, 1.32), p(6.99, y, 1.32), 0.072, c.black),
    tube(p(6.28, s * 1.48, 1.19), p(6.28, s * 1.52, 1.19), 0.096, c.gearSteel),
    tube(p(6.28, y, 1.19), p(6.28, s * 1.48, 1.19), 0.126, c.black),
  ]);
}
export function cladding(s: number) {
  const section = (x: number) => [
    p(x, s * 0.63, 1.34),
    p(x, s * 1.41, 1.34),
    p(x, s * 1.39, 2.18),
    p(x, s * 0.8, 2.75),
    p(x, s * 0.63, 2.75),
  ];
  const a = section(5.84),
    b = section(6.72);
  return g81Part('apron:' + s, [
    ...a.slice(1).map((v, i) => surface([a[i], v, b[i + 1], b[i]], c.black)),
    box(5.85, s * 1.397 - 0.012, 1.55, 0.86, 0.024, 0.027, c.black),
    tube(p(6.28, s * 1.05, 2.48), p(6.28, s * 1.113, 2.48), 0.09, c.black),
    surface(a, c.black),
    surface([...b].reverse(), c.black),
  ]);
}
export function reservoir(s: number) {
  const y = s * 1.115;
  return g81Part(s > 0 ? 'air-reservoir' : 'long-tank:left', [
    tube(p(0.45, y, 1.78), p(2.56, y, 1.78), 0.253, c.red),
    ...[0.52, 2.45].flatMap((x) => [
      tube(p(x, y, 1.78), p(x + 0.044, y, 1.78), 0.264, c.darkRed),
      box(x, y - 0.04, 2.02, 0.044, 0.08, 0.105, c.black),
    ]),
  ]);
}
export function guide(s: number) {
  const y = s * 1.14,
    start = c.axles[2] - 1.045;
  return g81Part('crosshead-guide:' + s, [
    box(start, y - 0.07, 0.93, 2.7, 0.14, 0.13, c.red),
    box(start, y - 0.073, 1.05, 2.7, 0.146, 0.018, c.gearSteel),
    box(start, y - 0.11, 1.06, 0.14, 0.22, 0.67, c.red),
    tube(p(start, y, 1.67), p(start, s * 0.54, 1.41), 0.067, c.red),
  ]);
}

export function cabFoot(s: number) {
  const y = s * 1.32;
  return [
    box(-1.155, y - 0.08, 1.48, 1.59, 0.16, 0.12, c.red),
    tube(p(-1.14, y, 1.6), p(-1.14, y, 3.48), 0.022, c.greenLight),
    box(0.053, y - 0.019, 1.705, 0.306, 0.038, 0.242, c.greenLight),
    box(0.08, y - 0.021, 1.735, 0.252, 0.042, 0.182, c.black),
    box(0.084, y - 0.036, 1.727, 0.244, 0.072, 0.026, c.green),
    box(-1.16, y - 0.12, 1.323, 1.81, 0.24, 0.046, c.red),
    ...[-1.09, -0.55, 0.02, 0.4].map((x) =>
      box(x, y - 0.07, 1.369, 0.049, 0.12, 0.111, c.black),
    ),
    tube(p(0.65, y, 1.346), p(1.05, y, 1.53), 0.026, c.red),
    tube(p(1.05, y, 1.53), p(1.05, s * 1.1, 1.56), 0.026, c.red),
  ];
}
export function boilerSide(s: number) {
  const at = (x: number, y: number, z: number) => p(x, s * y, z);
  const line = [
    at(0.89, 0.41, 3.78),
    at(0.83, 0.78, 3.58),
    at(0.85, 0.96, 2.95),
    at(0.94, 0.97, 2.86),
    at(3.05, 0.97, 2.86),
  ];
  return [
    ...line.slice(1).map((v, i) => tube(line[i], v, 0.023, c.greenLight)),
    ...[2.34, 5.46].flatMap((x) => [
      box(x - 0.17, s * 0.942 - 0.025, 2.84, 0.34, 0.05, 0.35, c.green),
      box(x - 0.21, s * 0.964 - 0.065, 3.17, 0.42, 0.13, 0.036, c.black),
      box(x - 0.16, s * 0.97 - 0.018, 2.86, 0.32, 0.036, 0.029, c.greenLight),
      tube(at(x, 0.94, 3.12), at(x, 0.61, 3.68), 0.018, c.black),
    ]),
    ...[0.92, 1.15, 1.38, 1.61, 1.84].map((x) =>
      tube(at(x, 0.53, 3.692), at(x, 0.617, 3.77), 0.046, c.greenLight),
    ),
    tube(at(0.8, 0.58, 3.69), at(1.92, 0.58, 3.69), 0.042, c.green),
    tube(at(0.49, 1.28, 2.14), at(0.49, 1.28, 2.02), 0.033, c.black),
    tube(at(0.49, 1.28, 2.02), at(0.65, 1.28, 2.02), 0.033, c.black),
  ];
}
