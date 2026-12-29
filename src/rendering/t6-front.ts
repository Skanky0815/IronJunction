import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';
import { t11Lantern } from './t11-lamps';
import { extrude } from './t11-tank-body';

export function redEdge(s: number, path: number[][]) {
  const points = path.map(([x, z]) => p(x, s * 1.283, z));
  return surface(s > 0 ? points.reverse() : points, c.red);
}
function bendSegment([a, b]: number[], x: number, z: number) {
  return extrude(
    [
      [a, b],
      [a, b - 0.045],
      [x, z - 0.045],
      [x, z],
    ],
    -1.28,
    2.56,
    c.black,
  );
}
function apronEdge(s: number, bend: number[][]) {
  const path = [[3.25, 1.48], ...bend, [6.13, 1.205]];
  return path.slice(1).map(([x, z], i) => {
    const [a, b] = path[i];
    return redEdge(s, [
      [a, b - 0.045],
      [x, z - 0.045],
      [x, z],
      [a, b],
    ]);
  });
}
export function wittfeldApron() {
  const bend = [
    [5.49, 1.48],
    [5.51, 1.37],
    [5.56, 1.28],
    [5.64, 1.23],
    [5.75, 1.205],
  ];
  return t11Part('front-apron', [
    box(3.25, -1.28, 1.435, 2.24, 2.56, 0.045, c.black),
    ...bend.slice(1).flatMap(([x, z], i) => bendSegment(bend[i], x, z)),
    box(5.75, -1.28, 1.16, 0.38, 2.56, 0.045, c.black),
    ...[-1, 1].flatMap((s) => [
      ...apronEdge(s, bend),
      tube(p(5.97, s * 1.21, 1.2), p(5.92, s * 1.21, 1.57), 0.018, c.black),
      tube(p(5.92, s * 1.21, 1.57), p(5.92, s * 1.08, 1.57), 0.018, c.black),
    ]),
  ]);
}
const axle = cityLayouts.t6.leadingAxle;
const clearance = c.leadingRadius + 0.08;
export const archStart = axle - clearance;
const archEnd = axle + clearance;
const archTop = 1.12;
const cheekProfile: [number, number][] = [
  [archEnd, 0.39],
  [5.65, 0.39],
  [5.79, 0.82],
  [5.97, 0.88],
  [5.97, 1.16],
  [5.64, 1.16],
  [5.56, 1.235],
  [5.49, 1.435],
  [archEnd, 1.435],
];
function wheelArch(y: number) {
  const arc = Array.from({ length: 15 }, (_, i) => {
    const angle = (Math.PI * i) / 14;
    return [
      axle - clearance * Math.cos(angle),
      c.leadingRadius + clearance * Math.sin(angle),
    ];
  });
  const face = (x: number, z: number, depth: number) => p(x, y + depth, z);
  return arc.slice(1).flatMap(([x, z], i) => {
    const [a, b] = arc[i];
    const edge = (depth: number) => [
      face(a, b, depth),
      face(x, z, depth),
      face(x, archTop, depth),
      face(a, archTop, depth),
    ];
    return [
      surface(edge(0), c.red),
      surface(edge(0.14).reverse(), c.red),
      surface(
        [face(a, b, 0), face(a, b, 0.14), face(x, z, 0.14), face(x, z, 0)],
        c.red,
      ),
    ];
  });
}
function frameBridge(y: number) {
  const opening = 4.5,
    end = 4.69;
  return [
    ...wheelArch(y),
    box(
      archStart,
      y,
      archTop,
      opening - archStart,
      0.14,
      1.435 - archTop,
      c.red,
    ),
    box(opening, y, 1.3, end - opening, 0.14, 0.135, c.red),
    box(end, y, archTop, archEnd - end, 0.14, 1.435 - archTop, c.red),
    surface(
      [
        p(opening, y, archTop),
        p(end, y, archTop),
        p(end, y + 0.14, archTop),
        p(opening, y + 0.14, archTop),
      ],
      c.red,
    ),
    box(axle - 0.08, y + 0.03, 0.85, 0.16, 0.08, 0.23, c.darkRed),
  ];
}
export function wittfeldCheek(s: number) {
  const y = s * 0.56 - 0.07;
  return [
    ...extrude(cheekProfile, y, 0.14, c.red),
    ...frameBridge(y),
    box(4.94, s * 0.645 - 0.015, 0.57, 0.54, 0.03, 0.55, c.darkRed),
    box(4.965, s * 0.67 - 0.01, 0.595, 0.49, 0.02, 0.5, c.red),
    box(4.92, s * 0.655 - 0.025, 0.39, 0.73, 0.05, 0.045, c.darkRed),
    box(5.45, s * 0.71 - 0.09, 0.44, 0.14, 0.18, 0.1, c.red),
    box(5.6, s * 0.86 - 0.34, 0.875, 0.37, 0.68, 0.285, c.red),
  ];
}
function casing(s: number) {
  const top = (x: number) => p(x, s * 0.721, 2.52);
  const base = (x: number) => p(x, s * 1.3, 1.78);
  const inner = (x: number) => p(x, s * 0.52, 1.78);
  return [
    surface([top(3.02), top(3.51), base(3.51), base(2.94)], c.green),
    surface([top(3.51), inner(3.51), base(3.51)], c.green),
    surface([top(3.02), base(2.94), inner(2.94)], c.green),
    surface([top(3.02), inner(2.94), inner(3.51), top(3.51)], c.green),
    box(2.94, s * 0.91 - 0.39, 1.48, 0.57, 0.78, 0.3, c.green),
    box(2.92, s * 0.91 - 0.415, 1.76, 0.61, 0.83, 0.035, c.black),
  ];
}
function pump() {
  const at = (z: number) => p(4.23, 0.94, z);
  return t11Part('air-pump', [
    tube(at(1.48), at(2.13), 0.06, c.black),
    tube(at(1.61), at(1.96), 0.131, c.green),
    ...[1.6, 1.95].map((z) => tube(at(z), at(z + 0.04), 0.145, c.black)),
    tube(at(1.87), p(4.54, 0.94, 1.87), 0.023, c.green),
    tube(p(4.54, 0.94, 1.87), p(4.59, 0.94, 1.49), 0.023, c.green),
    tube(at(1.72), p(3.51, 0.94, 1.72), 0.022, c.green),
  ]);
}
function handrail() {
  const arc = Array.from({ length: 11 }, (_, i) => {
    const a = Math.PI * (0.14 + i * 0.072);
    return p(5.075, 0.754 * Math.cos(a), 2.52 + 0.754 * Math.sin(a));
  });
  return [
    ...arc.slice(1).map((q, i) => tube(arc[i], q, 0.018, c.green)),
    ...[-1, 1].flatMap((s) => [
      tube(p(4.96, s * 0.665, 2.89), p(5.075, s * 0.682, 2.84), 0.019, c.green),
      ...[3.33, 4.55].map((x) =>
        tube(p(x, s * 0.54, 3), p(x, s * 0.665, 2.89), 0.018, c.green),
      ),
    ]),
  ];
}
export function wittfeldFront() {
  return [
    t11Part('smokebox', [
      tube(p(3.15, 0, 2.52), p(4.95, 0, 2.52), 0.73, c.black),
      tube(p(4.9, 0, 2.52), p(4.96, 0, 2.52), 0.75, c.black),
      box(3.23, -0.49, 1.48, 1.64, 0.98, 0.52, c.black),
      ...handrail(),
    ]),
    t11Part('lamp:top', [
      tube(p(4.92, 0, 3.21), p(4.92, 0, 3.44), 0.056, c.black),
      ...t11Lantern(4.92, 0, 3.54),
    ]),
    ...[-1, 1].map((s) => t11Part('cylinder-cover:' + s, casing(s))),
    pump(),
  ];
}
