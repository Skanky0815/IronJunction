import { extrude } from './t11-tank-body';
import { T8_CAB, cityOffsets, citySand } from '../shared/t11-geometry';
import { point as p, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';
import { t11CabEnds, t11CabRoof } from './t11-cab-roof';
import { t11CabDoor } from './t11-cab-door';
import { roundedWindow } from './t11-city-body';
import { t11WaterNeck } from './t11-water-lid';
import { t11Lamps, t11Lantern } from './t11-lamps';
import { t11SmokeboxDoor } from './t11-smokebox-door';
import { lining } from './prussian-tank-lining';
import { t8CoalBoxes } from './t8-coal';

const { black, green, greenLight, red, darkRed } = T11;
const { front, rear, door } = T8_CAB;
const g = cityLayouts.t8;
const sides = [-1, 1];
const shift = cityOffsets.t8.extension;
const beamX = T11.frameFront + shift;
const deck = T11.cabFloorZ;
const tankTop = T11.tankTopZ + cityOffsets.t8.water;
function move(part: Part, x: number, z = 0) {
  const q = part.origin;
  return { ...part, origin: p(q.x + x, q.y, q.z + z) };
}

export function t8Frame(
  beam: (s: number) => Part,
  steps: (s: number) => Part['shapes'],
) {
  return [
    t11Part('frame', [
      ...sides.flatMap(frameSide),
      box(3.88, -0.83, 0.39, 0.13, 1.66, 0.095, red),
      box(3.93, -0.62, 0.61, 0.09, 1.24, 0.29, darkRed),
      ...[-3.4, -1.23, 0.49, 2.24, 3.3].map((x) =>
        box(x, -0.58, 0.87, 0.12, 1.16, 0.61, darkRed),
      ),
      box(-beamX - 0.08, -1.29, 0.9, 0.16, 2.58, 0.28, red),
      box(-beamX, -1.26, 0.98, 0.56, 2.52, 0.51, red),
    ]),
    apron(),
    reservoir(),
    ...sides.flatMap((s) => [
      move(beam(s), s * shift),
      move(t11Part('steps:' + s, steps(s)), -cityOffsets.t8.cab),
    ]),
  ];
}
function frameSide(s: number) {
  return [
    box(-beamX, s * 0.57 - 0.06, 1.0, 7.56, 0.12, 0.485, red),
    ...g.axles.map((x) =>
      box(x - 0.255, s * 0.57 - 0.06, 0.49, 0.51, 0.12, 0.51, darkRed),
    ),
    box(2.18, s * 0.57 - 0.06, 0.45, 1.3, 0.12, 0.55, red),
    box(3.43, s * 0.57 - 0.06, 0.61, 0.58, 0.12, 0.39, red),
    box(3.48, s * 0.57 - 0.06, 0.9, 0.6, 0.12, 0.28, red),
    box(3.91, s * 0.72 - 0.04, 0.13, 0.09, 0.08, 0.79, red),
  ];
}

function apron() {
  return t11Part('running-board', [
    box(-beamX, -1.29, 1.485, 7.56, 2.58, 0.075, black),
    ...sides.map((s) =>
      box(-beamX, s * 1.31 - 0.02, 1.485, 7.56, 0.04, 0.075, red),
    ),
    box(3.48, -1.3, 1.18, 0.68, 2.6, 0.035, black),
    box(3.48, -0.68, 1.215, 0.39, 1.36, 0.31, black),
    ...sides.map((s) =>
      box(3.48, s * 1.28 - 0.02, 1.15, 0.68, 0.04, 0.03, red),
    ),
    box(3.45, -1.3, 1.18, 0.03, 2.6, 0.305, black),
  ]);
}
function reservoir() {
  const z = 0.75;
  return t11Part('air-reservoir', [
    tube(p(-3.48, -1.12, z), p(-3.48, 1.12, z), 0.26, red),
    ...sides.flatMap((s) => [
      box(-3.54, s * 0.9 - 0.06, z + 0.09, 0.12, 0.12, 0.24, darkRed),
      tube(p(-3.48, s * 0.89, z), p(-3.48, s * 0.95, z), 0.27, darkRed),
      tube(p(-3.48, s * 1.13, z), p(-3.16, s * 1.13, 1.06), 0.028, darkRed),
    ]),
  ]);
}

export function t8Body() {
  const [back, face] = t11CabEnds(0.095);
  return [
    move(back, rear - T11.cabRear),
    move(face, front - T11.cabFront),
    t11Part(
      'cab-roof',
      t11CabRoof(rear - 0.08, front + 0.12, 1.39, 3.65, 0.25),
    ),
    t11Part('ventilator', [
      box(-3.52, -0.47, 3.84, 0.88, 0.94, 0.16, black),
      ...t11CabRoof(-3.57, -2.59, 0.53, 4, 0.1),
    ]),
    topLamp(),
    ...t8CoalBoxes(),
    ...boiler(),
    ...fittings(),
    ...t11Lamps().map((q) =>
      move(q, q.id.startsWith('t11:lamp:1:') ? shift : -shift),
    ),
    ...sides.flatMap((s) => [
      cabSide(s),
      move(t11CabDoor(s), -cityOffsets.t8.cab),
      tank(s),
      move(t11WaterNeck(s), 0, cityOffsets.t8.water),
      pipes(s),
      cladding(s),
    ]),
  ];
}
function cabSide(s: number) {
  const y = s * 1.235;
  const wall = (x: number, w: number, z: number, h: number) =>
    box(x, y - 0.035, z, w, 0.07, h, green);
  const a = door - 0.36,
    b = door + 0.36;
  return t11Part('cab-side:' + s, [
    wall(rear, a - rear, deck, 3.65 - deck),
    wall(b, front - b, deck, 2.78 - deck),
    wall(a, front - a, 3.47, 0.18),
    wall(a, 0.07, 2.67, 0.8),
    wall(a + 0.07, 0.65, 2.67, 0.11),
    wall(front - 0.535, 0.08, 2.78, 0.69),
    ...roundedWindow(front - 0.455, y),
    wall(front - 0.08, 0.08, 2.78, 0.69),
    ...roundedWindow(front - 0.91, y - s * 0.018),
    tube(p(a + 0.07, y, 3.47), p(front - 0.535, y, 3.47), 0.025, greenLight),
    ...[a, b].map((x) =>
      tube(p(x, s * 1.31, deck), p(x, s * 1.31, 2.83), 0.024, green),
    ),
    tube(p(b, s * 1.3, 2.75), p(front, s * 1.3, 2.75), 0.022, greenLight),
  ]);
}
function tank(s: number) {
  const y = s * 0.96;
  const end = 0.5;
  return t11Part('water-tank:' + s, [
    ...extrude(
      [
        [front, deck],
        [end, deck],
        [end, tankTop - 0.045],
        [0.25, tankTop],
        [front, tankTop],
      ],
      y - 0.32,
      0.64,
      green,
    ),
    ...tankRim(y, end),
    ...lining(door + 0.415, end - 0.055, s * 1.285, 1.65, tankTop - 0.06, true),
    ...[1.82, 2.29].map((z) =>
      tube(p(end, y, z), p(end + 0.15, y, z), 0.034, green),
    ),
    tube(p(end + 0.15, y, 1.82), p(end + 0.15, y, 2.29), 0.022, green),
  ]);
}
function boiler() {
  const axis = (x: number) => p(x, 0, 2.48);
  return [
    t11Part('boiler', [
      tube(axis(front), axis(2.42), 0.685, green),
      ...[-1.11, -0.46, 0.54, 1.62, 2.31].map((x) =>
        tube(axis(x), axis(x + 0.034), 0.702, greenLight),
      ),
      box(front - 0.31, -0.55, deck, 0.79, 1.1, 1.26, black),
    ]),
    t11Part('smokebox', [
      tube(axis(2.42), axis(3.62), 0.695, black),
      ...[2.42, 3.56].map((x) => tube(axis(x), axis(x + 0.06), 0.72, black)),
      box(2.55, -0.48, deck, 0.89, 0.96, 0.65, black),
    ]),
    move(
      t11Part(
        'smokebox-door',
        t11SmokeboxDoor().map((shape) => ({
          ...shape,
          color: shape.color === T11.steel ? T11.motion : shape.color,
        })),
      ),
      3.62 - 4.5,
      2.48 - T11.boilerZ,
    ),
  ];
}
function fittings() {
  const stack = (z: number) => p(g.chimney, 0, z);
  const dome = (z: number) => p(1.13, 0, z);
  const { x, z } = citySand.t8;
  return [
    t11Part('chimney', [
      tube(stack(3.09), stack(3.29), 0.253, black),
      tube(stack(3.26), stack(g.height), 0.187, black),
      tube(stack(g.height - 0.035), stack(g.height), 0.205, black),
    ]),
    t11Part('steam-dome', [
      tube(dome(3), dome(3.76), 0.37, green),
      ...[0.362, 0.333, 0.27, 0.18].map((r, i) =>
        tube(dome(3.76 + i * 0.035), dome(3.795 + i * 0.035), r, green),
      ),
      tube(dome(3.9), dome(3.98), 0.033, black),
    ]),
    t11Part('sand-box', [
      box(x - 0.315, -0.32, 3.05, 0.63, 0.64, z - 3.095, green),
    ]),
    accessories(),
  ];
}
function accessories() {
  const bell = (z: number) => p(2.78, 0, z);
  return t11Part('boiler-fittings', [
    tube(bell(3.12), bell(3.35), 0.074, black),
    tube(bell(3.32), bell(3.49), 0.147, black),
    tube(bell(3.31), bell(3.34), 0.18, black),
    tube(bell(3.49), bell(3.54), 0.11, black),
    ...sides.map((s) =>
      tube(p(-1.35, s * 0.135, 3.1), p(-1.35, s * 0.135, 3.43), 0.047, black),
    ),
    tube(p(-1.58, 0.53, 2.95), p(-1.58, 0.53, 3.67), 0.038, black),
    tube(p(-1.58, 0.53, 3.62), p(-1.58, 0.53, 3.78), 0.062, T11.brass),
  ]);
}
function pipes(s: number) {
  const q = (x: number, y: number, z: number) => p(x, s * y, z);
  return t11Part('steam-pipes:' + s, [
    tube(q(front, 0.67, 2.87), q(3.48, 0.67, 2.87), 0.023, green),
    ...[-1.38, -0.62, 0.43, 1.61, 2.28, 3.38].map((x) =>
      tube(q(x, 0.52, 2.87), q(x, 0.68, 2.87), 0.02, black),
    ),
    tube(q(2.59, 0.67, 2.71), q(3.45, 0.67, 2.71), 0.075, black),
    tube(q(0.05, 0.3, 3.32), q(0.33, 0.78, 2.65), 0.024, green),
    tube(q(0.5, 0.64, 2.48), q(2.42, 0.64, 2.48), 0.024, greenLight),
    tube(q(2.82, 0.71, 2.71), q(2.82, 0.71, 2.2), 0.034, black),
    tube(q(2.96, 0.71, 2.71), q(2.96, 0.71, 2.2), 0.034, black),
    ...(s > 0
      ? []
      : [
          tube(q(1.43, 0.91, 1.56), q(1.43, 0.91, 2.05), 0.113, black),
          tube(q(1.43, 0.91, 2.05), q(1.43, 0.91, 2.3), 0.084, black),
          tube(q(1.43, 0.91, 2.3), q(1.62, 0.65, 2.8), 0.022, black),
        ]),
  ]);
}
function cladding(s: number) {
  const strip = (x: number) => [
    p(x, s * 0.46, 2.26),
    p(x, s * 0.71, 2.26),
    p(x, s * 1.29, deck),
    p(x, s * 0.46, deck),
  ];
  const a = strip(2.51),
    b = strip(3.34);
  return t11Part('cylinder-shroud:' + s, [
    surface(a, black),
    surface([...b].reverse(), black),
    ...[0, 1, 2].map((i) => surface([a[i], a[i + 1], b[i + 1], b[i]], black)),
  ]);
}

function topLamp() {
  return t11Part('upper-lantern', [
    box(3.57, -0.085, 3.105, 0.21, 0.17, 0.065, black),
    tube(p(3.71, 0, 3.16), p(3.71, 0, 3.28), 0.065, black),
    ...t11Lantern(3.71, 0, 3.38, 1),
  ]);
}

function tankRim(y: number, end: number) {
  return [
    box(front, y - 0.335, tankTop, 0.25 - front, 0.67, 0.04, green),
    ...extrude(
      [
        [0.25, tankTop],
        [end + 0.02, tankTop - 0.048],
        [end + 0.02, tankTop - 0.008],
        [0.25, tankTop + 0.04],
      ],
      y - 0.335,
      0.67,
      green,
    ),
  ];
}
