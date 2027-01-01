import { cassel } from '../shared/g12-geometry';
import type { EarlyKey } from '../shared/g12-family';
import { g12 as g, earlyDeckTop, earlyDrop, part, sides } from './g12-spec';
import { point as p } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { LOCO_PAINT as c } from './loco-paint';
import { turned } from './s9-hatches';
export const stackHeight = (key: EarlyKey) =>
  key !== 'g121-sachsen' ? 4.39 : 4.55;
export function stack(key: EarlyKey) {
  const top = stackHeight(key),
    x = g.chimney;
  const ring = (a: number, b: number, r: number, color = c.black) =>
    tube(p(x, 0, a), p(x, 0, b), r, color);
  return part(
    'chimney',
    [
      ring(3.88, 4, 0.32),
      ring(3.98, top - 0.03, 0.237),
      ring(top - 0.06, top, 0.268),
      ring(top, top + 0.004, 0.203, 0x080808),
    ],
    'engine',
    { smoke: p(x, 0, top) },
  );
}
export const bonnetX = cassel.bonnetX;
function bonnet() {
  const x = bonnetX;
  return part('sand:combined', [
    box(x - 0.58, -0.455, 3.83, 1.16, 0.91, 0.36, c.green),
    ...sides.flatMap((d) => [
      tube(p(x + d * 0.58, 0, 3.83), p(x + d * 0.58, 0, 4.19), 0.455, c.green),
      tube(p(x + d * 0.58, 0, 4.19), p(x + d * 0.58, 0, 4.221), 0.465, c.black),
      tube(p(x + d * 0.58, 0, 4.22), p(x + d * 0.58, 0, 4.26), 0.39, c.green),
    ]),
    box(x - 0.58, -0.46, 4.19, 1.16, 0.92, 0.031, c.black),
    box(x - 0.58, -0.39, 4.22, 1.16, 0.78, 0.04, c.green),
  ]);
}
export function bonnetLid(open = 0) {
  const x = bonnetX,
    hinge = p(x, -0.34, 4.26);
  return turned(
    part(
      'sand-lid:combined',
      [
        box(x - 0.51, -0.34, 4.26, 1.02, 0.68, 0.035, c.green),
        tube(p(x - 0.13, 0, 4.305), p(x + 0.13, 0, 4.305), 0.021, c.black),
      ],
      'engine',
      { hinge, inlet: p(x, 0, 4.3) },
    ),
    hinge,
    open * 1.5,
    'x',
  );
}
function ladder(s: number, x: number) {
  const at = (d: number, z: number, y = 1.056) => p(x + d, s * y, z);
  return part('ladder:' + s, [
    ...sides.flatMap((d) => [
      tube(at(d * 0.17, 1.68), at(d * 0.17, 3.46), 0.022, c.black),
      tube(at(d * 0.17, 3.46), at(d * 0.17, 4.07, 0.42), 0.022, c.black),
    ]),
    ...[1.82, 2.1, 2.38, 2.66, 2.94, 3.22, 3.46].map((z) =>
      tube(at(-0.17, z), at(0.17, z), 0.018, c.black),
    ),
  ]);
}
function sandLines(s: number) {
  const at = (d: number, z: number, y = 1.056) => p(bonnetX + d, s * y, z);
  return part(
    'sand-lines:' + s,
    sides.flatMap((d) => [
      tube(at(d * 0.43, 4.12, 0.45), at(d * 1.06, 3.47), 0.025, c.black),
      tube(at(d * 1.06, 3.47), at(d * 1.82, 1.68), 0.025, c.black),
    ]),
  );
}
function bell() {
  const at = (z: number) => p(7.46, 0, z);
  return part('bell', [
    tube(at(3.92), at(4.09), 0.041, c.black),
    tube(at(4.05), at(4.095), 0.164, c.black),
    tube(at(4.095), at(4.19), 0.124, c.black),
    tube(at(4.19), at(4.25), 0.093, c.black),
    tube(at(4.25), at(4.295), 0.042, c.motion),
    tube(at(4.27), p(7.28, 0, 4.25), 0.016, c.black),
    tube(p(7.28, 0, 4.25), p(7.21, 0, 3.96), 0.016, c.black),
  ]);
}
function cover(s: number) {
  const at = (x: number, z: number, y: number) => p(x, y * s, z);
  return part('steam-cover:' + s, [
    ...coverSheets(at),
    box(6.48, 0.99 * s - 0.065, 2.84, 0.54, 0.13, 0.29, c.black),
    tube(at(6.2, 1.83, 1.24), at(6.2, 1.83, 1.328), 0.103, c.black),
    ...[6.39, 7.05].map((x) =>
      tube(at(x, 1.8, 1.3), at(x, 2.2, 1.095), 0.012, c.greenLight),
    ),
    ...[
      [1.8, 1.3],
      [2.2, 1.095],
    ].map(([z, y]) =>
      tube(at(6.39, z, y), at(7.05, z, y), 0.012, c.greenLight),
    ),
  ]);
}
function tank(s: number, above: boolean) {
  const z = above ? 1.925 : 1.481,
    y = 1.11 * s,
    r = above ? 0.237 : 0.13;
  const a = above ? -0.64 : -0.78,
    b = above ? 1.42 : 0.08;
  const at = (x: number) => p(x, y, z);
  return part('air-reservoir:' + s, [
    tube(at(a), at(b), r, c.green),
    ...[a, b].map((x) => tube(at(x - 0.036), at(x + 0.036), r * 0.94, c.black)),
    ...[a + 0.16, b - 0.16].flatMap((x) => [
      tube(at(x - 0.026), at(x + 0.026), r + 0.011, c.black),
      box(x - 0.04, y - 0.09, above ? 1.68 : 1.56, 0.08, 0.18, 0.1, c.black),
    ]),
  ]);
}
export function earlyDetails(key: EarlyKey) {
  const saxon = key === 'g121-sachsen';
  return [
    stack(key),
    ...sides.map(cover),
    ...sides.map((s) => tank(s, saxon && s === 1)),
    ...sides.map((s) => ladder(s, saxon ? cassel.sand[1] : bonnetX)),
    ...(saxon ? [bell()] : [bonnet(), ...sides.map(sandLines)]),
  ];
}
export function smallCylinder(s: number) {
  const height = 0.17 - earlyDrop;
  const x = g.drive + 4.51,
    y = s * 1.14,
    at = (d: number, z = 0.88) => p(x + d, y, z);
  return part(
    'compact-cylinder:' + s,
    [
      tube(at(-0.425), at(0.425), 0.354, c.green),
      box(x - 0.403, y - 0.245, 1.02, 0.806, 0.49, 0.33, c.green),
      tube(at(-0.425, 1.31), at(0.425, 1.31), 0.167, c.green),
      ...sides.flatMap((d) => [
        tube(at(0.425 * d), at(0.46 * d), 0.36, c.black),
        tube(at(0.46 * d), at(0.48 * d), 0.295, c.motion),
        tube(at(0.425 * d, 1.31), at(0.46 * d, 1.31), 0.149, c.black),
        tube(at(0.33 * d, 0.55), at(0.33 * d, 0.32), 0.036, c.motion),
        box(x + 0.31 * d - 0.05, y - 0.083, 1.46, 0.1, 0.166, height, c.black),
      ]),
      tube(at(0.47), at(0.61), 0.106, c.black),
      tube(at(0.6), at(1.21), 0.067, c.black),
      tube(at(0.45, 1.31), at(0.68, 1.31), 0.079, c.black),
    ],
    'engine',
    { drain: at(0.33, 0.32) },
  );
}

const line = [
  [1.68, 1.36],
  [1.87, 1.23],
  [2.12, 1.11],
  [2.43, 1.035],
  [2.81, 1.003],
];
function coverSheets(
  at: (x: number, z: number, y: number) => ReturnType<typeof p>,
) {
  const a = 6.01,
    b = 7.42;
  return [
    ...line.slice(1).flatMap(([z, y], i) => {
      const [h, r] = line[i];
      return [
        surface([at(a, h, r), at(b, h, r), at(b, z, y), at(a, z, y)], c.black),
        ...[a, b].map((x) =>
          surface(
            [at(x, h, 0.55), at(x, h, r), at(x, z, y), at(x, z, 0.55)],
            c.black,
          ),
        ),
      ];
    }),
    surface(
      [
        at(a, 2.81, 0.55),
        at(a, 2.81, 1.003),
        at(b, 2.81, 1.003),
        at(b, 2.81, 0.55),
      ],
      c.black,
    ),
  ];
}

export function earlyFront(d: number) {
  const x = 5.85 + cassel.cylinderShift,
    end = 7.31 + d;
  return [
    box(x, -0.59, 1.19, end - x, 1.18, 1.05, c.black),
    ...sides.flatMap((s) => [
      ...frontSteps(s, d),
      box(
        end,
        s * 0.59 - 0.065,
        1.19,
        g.beam - 7.31 - 0.08,
        0.13,
        earlyDeckTop - 0.06 - 1.19,
        c.red,
      ),
      tube(
        p(g.beam - 0.08 + d, s * 0.89, 1.18),
        p(8.41 + d, s * 1.24, earlyDeckTop - 0.06),
        0.042,
        c.red,
      ),
    ]),
  ];
}

function frontSteps(s: number, d: number) {
  const x = 7.95 + d,
    y = 1.38 * s;
  return [
    ...[x - 0.14, x + 0.14].map((a) =>
      tube(p(a, y, earlyDeckTop - 0.05), p(a, y, 0.66), 0.018, c.black),
    ),
    ...[0.66, 0.958, 1.26].map((z) =>
      box(x - 0.2, y - 0.09, z, 0.4, 0.18, 0.032, c.black),
    ),
  ];
}
