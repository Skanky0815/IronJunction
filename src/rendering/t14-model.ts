import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';
import { cityOffsets, citySand } from '../shared/t11-geometry';
import { t11CabEnds, t11CabRoof } from './t11-cab-roof';
import { rear, front, bunker, cabSide } from './t14-cab';
import { t11CabDoor } from './t11-cab-door';
import { t11WaterNeck } from './t11-water-lid';
import { t11Lamps, t14LampLift } from './t11-lamps';
import { t14Door } from './t14-front';
import { panelContour } from './prussian-panel';
import { extrude } from './t11-tank-body';
import type { Plaque } from './loco-plate-lettering';
const g = cityLayouts.t14;
const d = cityOffsets.t14;
const { black, green, greenLight, steel, brass } = T11;
const sides = [-1, 1];
const move = (q: Part, x: number, z = 0) => ({
  ...q,
  origin: p(q.origin.x + x, q.origin.y, q.origin.z + z),
});
export function t14Signs(el: boolean, long = false): Plaque[] {
  return [
    ['front', 0.28, 1.31, 2.32, { text: '', serial: true, height: 0.195 }],
    el
      ? ['cab', -3.04, 1.28, 2.29, { text: 'E.L.', height: 0.15 }]
      : ['emblem', -3.04, 1.28, 2.29],
    [
      'cab',
      -3.04,
      1.28,
      1.97,
      { text: long ? 'T 14.1' : 'T 14', height: 0.125 },
    ],
  ];
}
function raisedRoof() {
  return t11Part('ventilator', [
    box(rear, -0.56, 3.97, front - rear, 1.12, 0.3, black),
    ...t11CabRoof(rear - 0.04, front + 0.04, 0.64, 4.27, 0.055),
    ...sides.flatMap((s) =>
      [-4.98, -4.29, -3.39, -2.74].map((x) =>
        box(x, s * 0.565 - 0.015, 4.07, 0.36, 0.03, 0.12, greenLight),
      ),
    ),
  ]);
}
export function cab(long = false) {
  const [back, face] = t11CabEnds(0.13);
  return [
    move(back, rear - T11.cabRear, 0.12),
    move(face, front - T11.cabFront, 0.12),
    t11Part(
      'cab-roof',
      t11CabRoof(rear - 0.09, front + 0.15, 1.39, 3.77, 0.25),
    ),
    long
      ? raisedRoof()
      : t11Part('ventilator', [
          box(-4.04, -0.43, 3.97, 0.63, 0.86, 0.12, black),
          ...t11CabRoof(-4.1, -3.35, 0.49, 4.09, 0.05),
        ]),
    t11Part('cab-floor', [
      box(rear, -1.25, 1.56, front - rear, 2.5, 0.12, green),
    ]),
    t11Part('cab-interior', [
      box(front - 0.53, -0.68, 1.68, 0.6, 1.36, 1.15, black),
    ]),
  ];
}
export function t14Body() {
  return [
    ...cab(),
    ...bunker(),
    ...boiler(),
    ...fittings(),
    ...t11Lamps().map((a) =>
      a.id.startsWith('t11:lamp:1:')
        ? move(a, d.extension, t14LampLift)
        : move(a, -d.extension),
    ),
    ...sides.flatMap((s) => [
      cabSide(s),
      move(t11CabDoor(s), -d.cab),
      tank(s),
      pipes(s),
      move(t11WaterNeck(s), 0, d.water),
    ]),
  ];
}
function tankLining(s: number, top: number) {
  const line = [
    [front + 0.1, 1.825],
    [0.74, 1.825],
    [0.84, 1.965],
    [1.73, 1.965],
    [1.83, 1.825],
    [3.19, 1.825],
    [3.19, top - 0.25],
    [2, top - 0.1],
    [front + 0.1, top - 0.1],
  ];
  return panelContour(line, s * 1.306);
}
function tank(s: number) {
  const y = s > 0 ? 0.68 : -1.3;
  const top = T11.tankTopZ + d.water;
  return t11Part('water-tank:' + s, [
    ...tankWall(y, top),
    ...tankLining(s, top),
    box(front, y - 0.012, top, 2.03 - front, 0.644, 0.042, green),
    ...extrude(
      [
        [2.03, top],
        [3.29, top - 0.16],
        [3.29, top - 0.118],
        [2.03, top + 0.042],
      ],
      y - 0.012,
      0.644,
      green,
    ),
    box(front, y, 1.72, 0.81 - front, 0.62, 0.16, green),
    box(1.78, y, 1.72, 1.51, 0.62, 0.16, green),
    box(0.81, s * 0.853 - 0.16, 1.72, 0.97, 0.32, 0.16, black),
    ...tankTrim(s),
  ]);
}
export function boiler(long = false) {
  const axis = (x: number) => p(x, 0, g.boilerZ);
  return [
    t11Part('boiler', [
      tube(axis(front), axis(4.14), 0.848, green),
      ...[-1.88, -0.43, 0.84, 2.04, 3.18, 4.03].map((x) =>
        tube(axis(x), axis(x + 0.039), 0.867, greenLight),
      ),
      box(front, -0.62, 1.61, 1.64, 1.24, 1.13, black),
    ]),
    t11Part('smokebox', [
      tube(axis(4.14), axis(5.79), 0.911, black),
      ...[4.14, 5.72].map((x) => tube(axis(x), axis(x + 0.07), 0.93, black)),
    ]),
    t14Door(),
    t11Part('chimney', [
      tube(p(g.chimney, 0, 3.55), p(g.chimney, 0, 3.77), 0.31, black),
      tube(p(g.chimney, 0, 3.74), p(g.chimney, 0, 4.12), 0.219, black),
      tube(
        p(g.chimney, 0, 4.1),
        p(g.chimney, 0, long ? 4.25 : g.height),
        0.249,
        black,
      ),
    ]),
  ];
}
export function fittings() {
  const x = citySand.t14.x;
  const dome = (z: number) => p(1.38, 0, z);
  return [
    t11Part('sand-box', [
      box(x - 0.37, -0.365, 3.45, 0.74, 0.73, 0.62, green),
      box(x - 0.385, -0.38, 4.07, 0.77, 0.76, 0.03, greenLight),
    ]),
    t11Part('steam-dome', [
      tube(dome(3.41), dome(3.66), 0.49, green),
      tube(dome(3.64), dome(4.01), 0.439, green),
      ...[0.424, 0.385, 0.315, 0.21].map((r, i) =>
        tube(dome(4.01 + 0.035 * i), dome(4.045 + 0.035 * i), r, green),
      ),
    ]),
    t11Part('valves', [
      tube(p(-1.91, 0, 3.45), p(-1.91, 0, 3.86), 0.17, black),
      ...sides.map((s) =>
        tube(p(-1.91, s * 0.09, 3.81), p(-1.91, s * 0.09, 4.08), 0.063, brass),
      ),
      tube(p(-1.91, 0, 4), p(-1.57, 0, 4), 0.027, black),
      tube(p(-1.45, 0, 3.6), p(-1.45, 0, 4.16), 0.025, brass),
    ]),
    bell(),
    pump(),
  ];
}
function bell() {
  const at = (z: number) => p(3.46, 0, z);
  return t11Part('bell', [
    tube(at(3.54), at(3.79), 0.145, black),
    tube(at(3.78), at(3.84), 0.16, black),
    tube(at(3.84), at(3.96), 0.122, black),
    tube(at(3.96), at(4.02), 0.083, black),
  ]);
}
function pump() {
  const at = (z: number) => p(5.62, 0.9, z);
  return t11Part('pump', [
    tube(at(1.56), at(1.72), 0.112, black),
    tube(at(1.68), at(2.06), 0.146, black),
    ...[1.59, 1.69, 1.98, 2.06].map((z) =>
      tube(at(z), at(z + 0.035), 0.164, greenLight),
    ),
    tube(at(2.1), at(2.32), 0.042, black),
  ]);
}
const pipePath = [
  [-2.25, 3.31],
  [1.28, 3.31],
  [1.4, 3.16],
  [3.94, 3.16],
  [4.05, 3.03],
  [4.05, 2.51],
  [4.15, 2.4],
  [5.1, 2.4],
  [5.22, 2.3],
  [5.22, 2.12],
  [5.55, 2.12],
];
export function pipes(s: number, long = false) {
  const at = (x: number, z: number) => {
    const radius = x < 4.14 ? 0.848 : 0.911;
    return p(x, s * (Math.sqrt(radius ** 2 - (z - g.boilerZ) ** 2) + 0.045), z);
  };
  const rail = (x: number) => p(x, s * 0.77, 3.32);
  const path = pipePath;
  return t11Part('pipes:' + s, [
    tube(rail(-2.2), rail(5.73), 0.021, steel),
    ...[-2.15, -0.64, 0.65, 2.04, 3.28, 4.36, 5.65].map((x) =>
      tube(p(x, s * 0.56, 3.32), rail(x), 0.026, black),
    ),
    ...(s > 0 ? path : [])
      .slice(1)
      .map(([x, z], i) =>
        tube(at(path[i][0], path[i][1]), at(x, z), 0.022, steel),
      ),
    tube(at(-2.24, 2.91), at(3.28, 2.91), 0.031, black),
    tube(at(3.28, 2.91), at(3.28, 2.48), 0.031, black),
    ...(s > 0
      ? [tube(at(5.55, 2.12), p(5.62, s * 0.9, 2.12), 0.022, steel)]
      : []),
    ...(long ? [] : sandPipes(s)),
  ]);
}

function sandPipes(s: number) {
  return sides.flatMap((a) => {
    const at = (x: number, y: number, z: number) =>
      p(citySand.t14.x + a * x, s * y, z);
    const bend = at(0.7, 0.735, 3.32);
    return [
      tube(at(0.35, 0.34, 3.78), bend, 0.023, greenLight),
      tube(bend, at(1.26, 0.94, 2.74), 0.023, greenLight),
    ];
  });
}

function tankTrim(s: number) {
  const y = s * 1.306;
  return [
    ...[-2.25, -0.94, 0.4, 1.78, 3.24].map((x) =>
      box(x, y - 0.008, 1.89, 0.019, 0.016, x > 3 ? 0.65 : 0.78, greenLight),
    ),
    box(3.27, s * 0.99 - 0.24, 2.18, 0.135, 0.48, 0.052, black),
    tube(p(front, s * 1.345, 1.634), p(3.29, s * 1.345, 1.634), 0.023, T11.red),
    tube(p(3.29, s * 1.345, 1.634), p(3.45, s * 1.345, 1.785), 0.023, T11.red),
    tube(p(3.45, s * 1.345, 1.785), p(4.72, s * 1.345, 1.785), 0.023, T11.red),
  ];
}

function tankWall(y: number, top: number) {
  return extrude(
    [
      [front, 1.88],
      [3.29, 1.88],
      [3.29, top - 0.16],
      [2.03, top],
      [front, top],
    ],
    y,
    0.62,
    green,
  );
}
