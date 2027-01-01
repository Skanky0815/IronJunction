import { G81, g81Part } from './g81-spec';
import { point as p } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
const { black, green, greenLight, roof } = G81;
export function earlyFittings() {
  return [
    g81Part(
      'cab-sill',
      [-1, 1].map((s) =>
        box(-1.93, s * 1.28 - 0.04, 1.11, 1.75, 0.08, 0.12, G81.red),
      ),
    ),
    g81Part('cab-vent', [
      box(-1.61, -0.48, 3.71, 1.08, 0.96, 0.2, roof),
      box(-1.66, -0.52, 3.91, 1.18, 1.04, 0.04, black),
    ]),
    g81Part('door-hardware', door()),
    g81Part('boiler-lines', [-1, 1].flatMap(lines)),
    ...[-1, 1].map((s) => g81Part('underfloor-tank:' + s, reservoir(s))),
    ...[-1, 1].map((s) => g81Part('apron:' + s, apron(s))),
  ];
}
function lines(s: number) {
  const at = (x: number, y: number, z: number) => p(x, y * s, z);
  const path = [
    at(4.7, 0.35, 3.51),
    at(4.7, 0.65, 3.22),
    at(4.67, 0.9, 2.77),
    at(4.59, 0.94, 1.52),
    at(4.59, 0.94, 0.33),
    at(4.46, 0.75, 0.15),
  ];
  return [
    ...path.slice(1).map((b, i) => tube(path[i], b, 0.021, green)),
    tube(at(0.39, 0.88, 2.61), at(7.71, 0.88, 2.61), 0.022, green),
    tube(at(7.71, 0.88, 2.61), at(7.71, 0.85, 2.39), 0.022, black),
    tube(at(-1.35, 1.03, 1.24), at(-1.35, 1.03, 2.48), 0.022, greenLight),
    tube(at(-1.35, 1.03, 2.48), at(-1.25, 1.26, 2.48), 0.022, greenLight),
  ];
}
function reservoir(s: number) {
  const at = (x: number) => p(x, s * 0.98, 0.79);
  return [
    tube(at(-1.29), at(0.045), 0.278, G81.red),
    ...[-1.13, -0.14].flatMap((x) => [
      tube(at(x - 0.022), at(x + 0.022), 0.287, G81.darkRed),
      box(x - 0.035, s * 0.98 - 0.035, 0.94, 0.07, 0.07, 0.24, G81.darkRed),
    ]),
  ];
}
export function apron(s: number) {
  const top = (x: number) => p(x, 0.845 * s, 2.35),
    foot = (x: number) => p(x, 1.23 * s, 1.6),
    inside = (x: number) => p(x, 0.63 * s, 1.6);
  const y = 1.13 * s;
  const slope = [top(6.96), top(7.74), foot(7.79), foot(6.87)];
  return [
    surface(s > 0 ? slope : slope.reverse(), black),
    ...[
      [6.96, 6.87],
      [7.74, 7.79],
    ].map(([x, b], i) => {
      const end = [top(x), foot(b), inside(b), p(x, 0.63 * s, 2.35)];
      return surface((i === 0) === s > 0 ? end : end.reverse(), black);
    }),
    box(6.94, y - 0.36, 0.81, 0.76, 0.72, 0.56, green),
    box(7.01, s * 1.49 - 0.012, 0.89, 0.62, 0.024, 0.41, greenLight),
    box(7.04, s * 1.505 - 0.012, 0.92, 0.56, 0.024, 0.35, green),
    tube(p(7.82, y, 0.95), p(8.02, y, 0.95), 0.118, black),
    tube(p(8.02, y, 0.95), p(8.57, y, 0.95), 0.049, black),
  ];
}
export function door(withLamp = true) {
  const rim = (a: number, r: number) =>
    p(8.09, r * Math.sin(a), 2.5 + r * Math.cos(a));
  return [
    ...Array.from({ length: 10 }, (_, i) =>
      tube(
        rim((i * Math.PI) / 5, 0.59),
        rim((i * Math.PI) / 5, 0.74),
        0.03,
        black,
      ),
    ),
    ...[-1, 1].flatMap((s) => [
      tube(p(8.104, 0, 3.02), p(8.104, s * 0.21, 2.92), 0.021, black),
      tube(p(8.104, s * 0.21, 2.92), p(8.104, s * 0.47, 2.92), 0.021, black),
    ]),
    ...(withLamp
      ? [
          box(7.91, -0.045, 3.27, 0.23, 0.09, 0.19, black),
          tube(p(7.98, 0, 3.51), p(8.19, 0, 3.51), 0.132, black),
          tube(p(8.19, 0, 3.51), p(8.2, 0, 3.51), 0.106, 0xd7ded3),
          tube(p(8.07, 0, 3.64), p(8.07, 0, 3.72), 0.04, black),
        ]
      : []),
  ];
}
