import {
  cabExtension,
  cityOffsets,
  citySand,
  T10_LIFT,
} from '../shared/t11-geometry';
import { point as p, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';
import { t11CabEnds, t11CabRoof } from './t11-cab-roof';
import { roundedWindow } from './t11-city-body';
import { t11CoalBunker } from './t11-coal-bunker';
import { t11WaterNeck } from './t11-water-lid';
import { t11Lamps } from './t11-lamps';
import { t11SmokeboxDoor } from './t11-smokebox-door';
import { panelContour } from './prussian-panel';
import { lining } from './prussian-tank-lining';
import { extrude } from './t11-tank-body';

const g = cityLayouts.t10;
const { black, green, greenLight, red, darkRed } = T11;
const d = cityOffsets.t10;
const beam = T11.frameFront + d.extension;
const rear = T11.cabRear - d.extension - cabExtension('t10');
const front = -2.42;
const sides = [-1, 1];
const top = T11.tankTopZ + d.water;
const deck = T11.cabFloorZ + T10_LIFT;
const door = -2.97 - d.cab;
function move(part: Part, x: number, z = 0) {
  const a = part.origin;
  return { ...part, origin: p(a.x + x, a.y, a.z + z) };
}
export function t10Frame(
  buffer: (s: number) => Part,
  steps: (s: number) => Part['shapes'],
) {
  return [
    t11Part('frame', [
      ...sides.flatMap(frameSide),
      ...[-4.8, -2.85, -0.65, 1.12, 3, 4.72].map((x) =>
        box(x, -0.58, 1.18, 0.14, 1.16, 0.31, darkRed),
      ),
      box(-beam - 0.08, -1.29, 0.9, 0.16, 2.58, 0.28, red),
      box(-beam, -1.29, 1.18, 0.73, 2.58, deck - 1.27, red),
      box(-beam, -1.29, deck - 0.09, beam + front, 2.58, 0.09, black),
    ]),
    runningBoard(),
    supports(),
    rearSupports(),
    ...sides.flatMap((s) => [
      move(buffer(s), s * d.extension),
      move(t11Part('steps:' + s, steps(s)), -d.cab, T10_LIFT),
    ]),
  ];
}
function runningBoard() {
  return t11Part('running-board', [
    ...sides.flatMap((s) => [
      box(
        front,
        s * 1.1 - 0.21,
        deck - 0.065,
        0.09 - front,
        0.42,
        0.065,
        black,
      ),
      box(0.82, s * 1.1 - 0.21, deck - 0.065, 4.13, 0.42, 0.065, black),
      box(-beam, s * 1.31 - 0.018, deck - 0.09, beam + 4.95, 0.036, 0.09, red),
      box(4.87, s * 0.94 - 0.37, 1.18, 0.08, 0.74, 0.6, black),
    ]),
    box(4.75, -1.29, 1.18, 0.58, 2.58, 0.035, black),
    box(3.21, -0.6, 1.49, 1.66, 1.2, 0.65, black),
    box(4.85, -0.6, 1.21, 0.1, 1.2, 0.62, black),
  ]);
}
export function t10Body() {
  const [back, face] = t11CabEnds(0.13);
  return [
    move(back, rear - T11.cabRear),
    move(face, front - T11.cabFront),
    t11Part('cab-roof', t11CabRoof(rear - 0.1, front + 0.16, 1.39, 3.65, 0.25)),
    t11Part('ventilator', [
      box(-3.48, -0.47, 3.88, 1, 0.94, 0.15, black),
      ...t11CabRoof(-3.53, -2.43, 0.52, 4.03, 0.076),
    ]),
    ...t11CoalBunker().map(bunker),
    ...t11Lamps().map((a) =>
      move(a, a.id.startsWith('t11:lamp:1:') ? d.extension : -d.extension),
    ),
    ...boiler(),
    ...fittings(),
    ...sides.flatMap(bodySide),
    frontDetails(),
  ];
}
function bodySide(s: number) {
  return [
    cabSide(s),
    cabDoor(s),
    tank(s),
    move(t11WaterNeck(s), 0, d.water),
    pipes(s),
    t11Part('lining:' + s, [
      ...lining(-3.56, -2.47, s * 1.278, deck + 0.07, 2.73),
      ...lining(-5.18, rear - 0.045, s * 1.3, deck + 0.075, 2.87),
    ]),
  ];
}
function tank(s: number) {
  const y = s * 0.97 - 0.31;
  const body = (x: number, end: number) =>
    box(x, y, deck, end - x, 0.62, top - deck, green);
  return t11Part('water-tank:' + s, [
    body(front, 0.09),
    body(0.82, 2.18),
    ...extrude([...arch(0), [0.82, top], [0.09, top]], y, 0.62, green),
    box(front, y - 0.018, top, 2.2 - front, 0.656, 0.04, green),
    ...panelContour(
      [
        [front + 0.08, deck + 0.07],
        [0.03, deck + 0.07],
        ...arch(0.06),
        [0.88, deck + 0.07],
        [2.1, deck + 0.07],
        [2.1, top - 0.08],
        [front + 0.08, top - 0.08],
      ],
      s * 1.286,
      0.038,
    ),
    tube(p(2.19, s * 0.98, 2.03), p(2.19, s * 0.98, 2.75), 0.025, greenLight),
  ]);
}
function arch(extra: number): [number, number][] {
  const r = 0.16 + extra;
  return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
    const a = ((i < 5 ? i : i - 1) * Math.PI) / 8;
    return [(i < 5 ? 0.25 : 0.66) - r * Math.cos(a), 2.1 + r * Math.sin(a)];
  });
}
function boiler() {
  const axis = (x: number) => p(x, 0, g.boilerZ);
  return [
    t11Part('boiler', [
      tube(axis(front), axis(3.29), 0.782, green),
      ...[-1.88, -0.82, 0.56, 1.76, 3.19].map((x) =>
        tube(axis(x), axis(x + 0.036), 0.799, greenLight),
      ),
      box(front - 0.5, -0.56, deck, 1.45, 1.12, 0.91, black),
    ]),
    t11Part('smokebox', [
      tube(axis(3.29), axis(4.89), 0.845, black),
      ...[3.29, 4.82].map((x) => tube(axis(x), axis(x + 0.07), 0.862, black)),
      tube(axis(4.89), axis(4.92), 0.805, black),
    ]),
    move(
      t11Part('smokebox-door', t11SmokeboxDoor(1.11)),
      0.42,
      g.boilerZ - T11.boilerZ,
    ),
  ];
}
function fittings() {
  const stack = (z: number) => p(g.chimney, 0, z);
  const dome = (z: number) => p(1.61, 0, z);
  const { x, z } = citySand.t10;
  return [
    t11Part('chimney', [
      tube(stack(3.44), stack(3.69), 0.256, black),
      tube(stack(3.67), stack(g.height), 0.176, black),
      tube(stack(g.height - 0.05), stack(g.height), 0.206, black),
    ]),
    bellPart(),
    t11Part('steam-dome', [
      tube(dome(3.32), dome(3.99), 0.39, green),
      ...[0.373, 0.33, 0.25, 0.15].map((r, i) =>
        tube(dome(3.99 + i * 0.04), dome(4.03 + i * 0.04), r, green),
      ),
    ]),
    t11Part('sand-box', [
      box(x - 0.32, -0.33, 3.42, 0.64, 0.66, z - 3.465, green),
    ]),
    t11Part(
      'safety-valves',
      sides.map((s) =>
        tube(p(-1.85, s * 0.14, 3.43), p(-1.85, s * 0.14, 3.89), 0.06, black),
      ),
    ),
  ];
}
function pipes(s: number) {
  const q = (x: number, y: number, z: number) => p(x, y * s, z);
  return t11Part('steam-pipes:' + s, [
    tube(q(front, 0.77, 3.1), q(4.76, 0.825, 3.1), 0.024, greenLight),
    ...[-1.61, -0.46, 0.94, 2.35, 3.35, 4.7].map((x) =>
      tube(
        q(x, 0.65, 3.1),
        q(x, 0.79 + (x - front) * 0.0076, 3.1),
        0.018,
        black,
      ),
    ),
    ...[-0.91, 0.64].map((x) =>
      tube(q(-0.17, 0.29, 3.8), q(x, 0.8, top), 0.024, green),
    ),
    tube(q(front, 0.8, 3.25), q(1.63, 0.8, 3.25), 0.026, green),
    tube(q(1.63, 0.8, 3.25), q(1.63, 0.8, 3.09), 0.026, green),
    tube(q(1.63, 0.78, 3.09), q(3.92, 0.89, 3.09), 0.043, black),
    tube(q(3.92, 0.89, 3.09), q(3.92, 0.89, 2.52), 0.043, black),
    tube(q(3.92, 0.89, 2.52), q(4.44, 0.96, 2.48), 0.043, black),
    tube(q(3.74, 0.66, 2.28), q(2.94, 1.05, 2.05), 0.118, black),
    tube(q(2.94, 1.05, 2.05), q(2.94, 1.05, 1.76), 0.12, black),
    ...hood(s),
    ...(s > 0 ? pump(2.39, s) : pump(4.52, s)),
  ]);
}

function bellPart() {
  const bell = (z: number) => p(3.66, 0, z);
  return t11Part('bell', [
    tube(bell(3.48), bell(3.82), 0.06, black),
    tube(bell(3.76), bell(3.94), 0.145, black),
    tube(bell(3.74), bell(3.79), 0.175, black),
  ]);
}

function supports() {
  return t11Part('deck-supports', [
    ...[-0.7, 1.44, 3.54, 4.52].map((x) =>
      box(x, -1.23, 1.51, 0.085, 2.46, 0.265, black),
    ),
    ...sides.flatMap((s) => [
      box(front, s * 0.55 - 0.065, 1.49, 3.21 - front, 0.13, 0.26, darkRed),
      box(0.83, s * 0.69 - 0.1, 1.77, 1.35, 0.2, 0.42, green),
      box(front, s * 0.69 - 0.1, 1.77, 0.09 - front, 0.2, 0.42, green),
      tube(p(4.85, s * 1.17, 1.83), p(4.85, s * 1.17, 2.13), 0.026, black),
      tube(p(4.85, s * 1.17, 2.13), p(4.65, s * 1.17, 2.13), 0.026, black),
      tube(p(4.65, s * 1.17, 2.13), p(4.65, s * 1.17, 1.83), 0.026, black),
    ]),
  ]);
}

function rearSupports() {
  return t11Part(
    'rear-supports',
    sides.flatMap((s) => [
      box(-4.52, s * 0.55 - 0.065, 1.49, 4.52 + front, 0.13, 0.26, darkRed),
      tube(p(-4.48, s * 1.09, 1.58), p(-2.61, s * 1.09, 1.58), 0.15, red),
      ...[-4.45, -2.67].map((x) =>
        box(x, s * 1.09 - 0.08, 1.56, 0.06, 0.16, 0.2, darkRed),
      ),
      box(door - 0.4, s * T11.stepY - 0.06, 0.37, 0.8, 0.12, 0.045, red),
      ...sides.map((k) =>
        tube(
          p(door + k * 0.37, s * T11.stepY, 0.37),
          p(door + k * 0.37, s * T11.stepY, 0.74),
          0.024,
          red,
        ),
      ),
    ]),
  );
}
function cabSide(s: number) {
  const y = s * 1.235;
  const wall = (a: number, b: number, z: number, h: number) =>
    box(a, y - 0.035, z, b - a, 0.07, h, green);
  return t11Part('cab-side:' + s, [
    wall(rear, door - 0.36, deck, 3.65 - deck),
    wall(door + 0.36, front, deck, 2.78 - deck),
    wall(door - 0.36, front, 3.47, 0.18),
    wall(door + 0.36, -3.53, 2.78, 0.69),
    wall(-3.155, -3.04, 2.78, 0.69),
    wall(-2.665, front, 2.78, 0.69),
    ...roundedWindow(-3.53, y),
    ...roundedWindow(-3.04, y),
    tube(
      p(door + 0.36, s * 1.286, 2.79),
      p(front, s * 1.286, 2.79),
      0.021,
      greenLight,
    ),
    tube(
      p(rear, s * 1.286, 2.79),
      p(door - 0.36, s * 1.286, 2.79),
      0.021,
      greenLight,
    ),
  ]);
}
function cabDoor(s: number) {
  const handle = (offset: number) => p(door + offset, s * 1.29, 2.61);
  const y = s * 1.235;
  return t11Part('cab-door:' + s, [
    box(door - 0.35, y - 0.04, deck, 0.7, 0.08, 0.94, green),
    ...sides.map((k) =>
      tube(
        p(door + k * 0.35, s * 1.312, deck),
        p(door + k * 0.35, s * 1.312, 2.82),
        0.023,
        greenLight,
      ),
    ),
    tube(p(door - 0.34, y, 2.78), p(door + 0.34, y, 2.78), 0.021, greenLight),
    tube(handle(0.14), handle(0.29), 0.019, black),
    ...sides.map((k) =>
      surface(
        [
          p(door + k * 0.36, y, 3.47),
          p(door + k * 0.36, y, 3.33),
          p(door + k * 0.32, y, 3.43),
          p(door + k * 0.22, y, 3.47),
        ],
        green,
      ),
    ),
  ]);
}

function hood(s: number) {
  const profile: [number, number][] = Array.from({ length: 7 }, (_, i) => {
    const a = (i * Math.PI) / 12;
    return [s * (0.66 + 0.53 * Math.cos(a)), deck + 0.56 * Math.sin(a)];
  });
  const section = [[s * 0.56, deck], ...profile, [s * 0.56, deck + 0.56]];
  const paths = [3.35, 4.52].map((x) => section.map(([y, z]) => p(x, y, z)));
  const [a, b] = paths;
  return [
    surface(a, black),
    surface([...b].reverse(), black),
    ...a.slice(1).map((v, i) => surface([a[i], v, b[i + 1], b[i]], black)),
  ];
}
function pump(x: number, s: number) {
  const at = (z: number) => p(x, 1.015 * s, z);
  return [
    tube(at(deck), at(2.52), 0.115, black),
    tube(at(2.17), at(2.46), 0.142, black),
    ...[deck, 2.11, 2.46].map((z) => tube(at(z), at(z + 0.033), 0.154, black)),
    tube(at(2.49), p(x, s * 0.72, 2.84), 0.039, black),
    tube(p(x, s * 0.72, 2.84), p(x - 0.18, s * 0.72, 2.84), 0.039, black),
  ];
}

function frontDetails() {
  return t11Part('front-details', [
    tube(p(4.8, -1.05, 0.56), p(4.8, 1.05, 0.56), 0.19, darkRed),
    ...sides.flatMap((s) => [
      box(4.7, s * 0.55 - 0.04, 0.57, 0.16, 0.08, 0.46, red),
      tube(p(4.82, s * 0.71, 2.48), p(4.82, s * 0.94, deck), 0.027, black),
      tube(p(4.9, s * 0.47, 2.19), p(5.2, s * 0.82, 1.22), 0.026, black),
      tube(p(4.59, s * 0.66, deck), p(4.77, s * 0.66, 2.45), 0.035, black),
    ]),
  ]);
}

function frameSide(s: number) {
  return [
    box(-beam, s * 0.55 - 0.065, 1.08, beam + 4.86, 0.13, 0.41, red),
    box(-4.44, s * 0.55 - 0.065, 0.66, 5.25, 0.13, 0.42, darkRed),
    box(4.86, s * 0.55 - 0.065, 0.93, 0.39, 0.13, 0.25, red),
    box(4.79, s * 0.72 - 0.04, 0.13, 0.09, 0.08, 0.98, red),
    ...g.axles.flatMap((x) => [
      box(x + 0.88, s * 0.78 - 0.06, 0.74, 0.075, 0.12, 0.27, black),
      tube(
        p(x + 0.91, s * 0.78, 0.87),
        p(x + 0.97, s * 0.69, 1.58),
        0.033,
        darkRed,
      ),
    ]),
  ];
}

function bunker(a: Part) {
  const part = move(a, -d.extension, T10_LIFT);
  const limit = rear + d.extension;
  return {
    ...part,
    shapes: part.shapes.map((shape) =>
      shape.kind === 'surface'
        ? {
            ...shape,
            points: shape.points.map((q) => p(Math.min(limit, q.x), q.y, q.z)),
          }
        : shape,
    ),
  };
}
