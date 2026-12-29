import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { t11Boiler } from './t11-boiler';
import { hagansCab } from './t15-cab';
import { extrude } from './t11-tank-body';
import { t11Lantern } from './t11-lamps';
import { t11Lamps } from './t11-lamps';
import { t11WaterNeck } from './t11-water-lid';
import { prussianLine } from './prussian-tank-lining';
import { cityLayouts } from './t11-layout';
import { T15_DROP, cityOffsets } from '../shared/t11-geometry';

const { red, darkRed, green, greenLight, black, gearSteel } = T11;
const sides = [-1, 1];
const d = cityOffsets.t15.extension;
const deck = 2 * cityLayouts.t15.radius + 0.025;
const tankBase = deck + 0.03;
const shift = (q: Part, x: number, z = 0) => ({
  ...q,
  origin: p(q.origin.x + x, q.origin.y, q.origin.z + z),
});
const path = [
  [-2.37, 1.56],
  [-0.41, 1.56],
  [-0.41, 1.92],
  [-0.19, 2.11],
  [0.46, 2.11],
  [0.68, 1.92],
  [0.68, 1.445],
  [2.5, 1.445],
  [2.5, 2.6],
  [-2.37, 2.6],
  [-2.37, 1.56],
];
function tank(s: number) {
  const y = s * 1.25,
    inside = s > 0 ? 0.77 : -1.25;
  const base = tankBase + T15_DROP;
  return t11Part('water-tank:' + s, [
    box(-2.44, inside, 1.48, 2.11, 0.48, 1.2, green),
    ...extrude(
      [
        [-0.33, 1.86],
        [-0.16, 2.03],
        [0.43, 2.03],
        [0.6, 1.86],
        [0.6, 2.68],
        [-0.33, 2.68],
      ],
      inside,
      0.48,
      green,
    ),
    box(0.6, inside, base, 1.98, 0.48, 2.68 - base, green),
    box(-2.44, inside - 0.017, 2.66, 5.02, 0.514, 0.02, greenLight),
    ...prussianLine(path.map(([x, z]) => p(x, s * 1.255, z))),
    ...rivets(s, y),
    ...[-2.1, -1.03].map((x) =>
      box(x, s * 1.265 - 0.02, 1.78, 0.44, 0.04, 0.045, greenLight),
    ),
  ]);
}
function fittings(s: number) {
  const y = s * 0.72;
  return t11Part('pipes:' + s, [
    tube(p(-2.44, y, 2.78), p(3.38, y, 2.78), 0.022, green),
    ...[-1.52, -0.51, 0.67, 1.9, 3.3].map((x) =>
      tube(p(x, s * 0.58, 2.78), p(x, y, 2.78), 0.029, black),
    ),
    tube(p(2.83, y, 1.44), p(2.83, y, 2.34), 0.095, black),
    tube(p(2.83, y, 2.12), p(2.83, y, 2.39), 0.126, green),
    tube(p(2.83, y, 2.35), p(2.83, s * 0.54, 2.55), 0.034, black),
    tube(p(2.83, y, 1.64), p(3.38, y, 1.64), 0.034, black),
    tube(p(3.56, s * 0.72, 2.56), p(3.56, s * 1.01, 1.29), 0.046, black),
    box(
      3.64,
      s * 0.77 - 0.13,
      1.2 + T15_DROP,
      0.89,
      0.26,
      1.12 - T15_DROP,
      black,
    ),
  ]);
}
function dome() {
  const at = (z: number) => p(1.34, 0, z);
  return t11Part('steam-dome', [
    tube(at(3), at(3.21), 0.42, green),
    tube(at(3.21), at(3.94), 0.385, green),
    ...[0, 1, 2, 3, 4].map((i) =>
      tube(
        at(3.94 + i * 0.04),
        at(3.98 + i * 0.04),
        0.38 * Math.sqrt(1 - (i / 5) ** 2),
        green,
      ),
    ),
  ]);
}
function boiler() {
  return [
    dome(),
    ...t11Boiler()
      .filter((q) => q.id !== 't11:steam-dome')
      .map((q) => {
        const dx =
          q.id === 't11:chimney'
            ? -0.22
            : q.id === 't11:sand-box'
              ? -0.245
              : q.id === 't11:safety-valves'
                ? -0.74
                : 0;
        return shift(
          q,
          dx,
          -T11.boilerLift - (q.id === 't11:chimney' ? 0.06 : 0),
        );
      }),
    t11Part('firebox', [
      tube(p(-2.44, 0, 2.43), p(-1.5, 0, 2.43), 0.76, green),
      box(-2.44, -0.56, 2.82, 1.11, 1.12, 0.46, green),
      box(4.41, -0.08, 3.11, 0.24, 0.16, 0.04, black),
      ...t11Lantern(4.53, 0, 3.29),
      box(3.4, -0.49, 1.18 + T15_DROP, 1.03, 0.98, 0.47 - T15_DROP, black),
    ]),
    t11Part('front-sandbox', [box(2.305, -0.31, 3.1, 0.61, 0.62, 0.43, green)]),
  ];
}
export function hagansBody() {
  return [
    ...[
      ...boiler(),
      ...hagansCab(),
      ...sides.flatMap((s) => [tank(s), fittings(s)]),
    ].map((q) => shift(q, 0, -T15_DROP)),
    ...t11Lamps().map((q) =>
      shift(q, q.id.startsWith('t11:lamp:-1:') ? -d : d),
    ),
    ...sides.map((s) => shift(t11WaterNeck(s), 0, cityOffsets.t15.water)),
  ];
}
function cylinder(s: number) {
  const y = s * 1.115,
    at = (x: number) => p(x, y, 0.65);
  return t11Part('cylinder:' + s, [
    tube(at(3.93), at(4.79), 0.4, black),
    ...[3.91, 4.76].map((x) => tube(at(x), at(x + 0.065), 0.415, black)),
    tube(at(4.82), at(4.91), 0.155, black),
    tube(at(4.91), at(5.24), 0.056, black),
    box(3.96, y - 0.245, 0.86, 0.75, 0.49, 0.31, black),
    ...[0.51, 0.79].map((z) =>
      box(2.75, y - 0.076, z - 0.027, 1.2, 0.152, 0.054, gearSteel),
    ),
    box(2.74, y - 0.05, 0.48, 0.066, 0.1, 0.87, red),
  ]);
}
function cheek(s: number) {
  const y = s * 1.25;
  return t11Part('running-board:' + s, [
    box(0.22, s * 0.56 - 0.06, 0.46, 5.04, 0.12, 0.72, darkRed),
    box(-5.3, y - 0.04, 1.4 - T15_DROP, 4.99, 0.08, 0.08, red),
    box(0.6, y - 0.04, tankBase - 0.08, 3.38, 0.08, 0.08, red),
    box(-0.35, s * 1.12 - 0.045, 1.02, 0.95, 0.09, 0.25, red),
    tube(p(-1.7, y, 1.41 - T15_DROP), p(-0.35, y, 1.12), 0.054, red),
    tube(p(0.55, y, 1.12), p(1.7, y, 1.245), 0.054, red),
    box(4.97, s * 0.74 - 0.045, 0.11, 0.08, 0.09, 0.81, red),
  ]);
}
export function hagansFrame(
  beam: (s: number) => Part,
  steps: (s: number) => Part['shapes'],
) {
  return [
    t11Part('frame', [
      box(-5.38, -1.29, 0.9, 0.16, 2.58, 0.28, red),
      box(-5.3, -1.23, 1.48 - T15_DROP, 2.86, 2.46, 0.08, black),
      box(-5.3, -0.61, 1.23, 8.7, 1.22, 0.25 - T15_DROP, darkRed),
      box(3.64, -1.28, 1.18, 1.74, 2.56, 0.025, black),
      box(0.6, -1.22, deck, 3.04, 2.44, 0.03, black),
      ...cityLayouts.t15.axles
        .slice(2)
        .map((x) => tube(p(x, -0.79, 0.6), p(x, 0.79, 0.6), 0.105, red)),
    ]),
    ...sides.flatMap((s) => [
      shift(beam(s), s * d),
      shift(t11Part('steps:' + s, steps(s)), -cityOffsets.t15.cab, -T15_DROP),
      cheek(s),
      cylinder(s),
    ]),
  ];
}
function rivets(s: number, y: number) {
  return [-2.38, -1.23, -0.36, 0.63, 1.68, 2.53].flatMap((x) =>
    Array.from({ length: 9 }, (_, i) => {
      const z = 1.54 + i * 0.135;
      return tube(p(x, y, z), p(x, s * 1.265, z), 0.013, greenLight);
    }),
  );
}
