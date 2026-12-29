import { t7FrameSide } from './t7-frame-side';
import { point as p, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { extrude } from './t11-tank-body';
import { t11CabEnds, t11CabRoof } from './t11-cab-roof';
import { t11CabDoor } from './t11-cab-door';
import { roundedWindow } from './t11-city-body';
import { t11WaterNeck } from './t11-water-lid';
import { t11CoalBunker } from './t11-coal-bunker';
import { t11Lamps } from './t11-lamps';
import { t11SmokeboxDoor } from './t11-smokebox-door';
import { lining } from './prussian-tank-lining';
import {
  cityOffsets,
  citySand,
  cityDrop,
  T7_CAB,
  T7_LOWER,
} from '../shared/t11-geometry';
import { cityLayouts } from './t11-layout';

const { green, black, red, darkRed } = T11;
const shift = -cityOffsets.t7.extension;
const entry = -cityOffsets.t7.cab;
const drop = -cityDrop('t7');
const sides = [-1, 1];
const g = cityLayouts.t7;
const front = g.chimney + 0.39;
const seam = front - 0.93;
const deckEnd = seam;
const tankFront = 2.205;
const deckTop = 1.6 - T7_LOWER;
const floor = T11.cabFloorZ + drop;
const { front: cabFront, rear: cabRear, door } = T7_CAB;
const setback = cabFront + 0.685;
const doorRear = door - 0.36;
const doorFront = door + 0.36;
const bend = cabFront - 0.295;
function move(part: Part, x: number, z = 0) {
  const a = part.origin;
  return { ...part, origin: p(a.x + x, a.y, a.z + z) };
}

export function t7Frame(
  beam: (s: number) => Part,
  steps: (s: number) => Part['shapes'],
) {
  return [
    t11Part('frame', [
      ...sides.flatMap((s) => t7FrameSide(s, boardProfile, sheet, deckEnd)),
      ...[-3.61, -1.34, 0.52, 2.4, 3.82].map(crossmember),
      box(-4.21, -1.29, 0.9, 0.16, 2.58, 0.28, red),
      box(-4.12, -1.28, 1.18, 0.55, 2.56, floor - 1.18 - sheet, red),
    ]),
    runningBoard(),
    ...sides.flatMap((s) => [
      move(beam(s), -s * shift),
      move(t11Part('steps:' + s, steps(s)), entry, drop),
      t11Part('rail-guard:' + s, [
        tube(p(3.9, s * 0.72, 0.94), p(3.9, s * 0.72, 0.14), 0.042, red),
      ]),
    ]),
  ];
}

export function t7Body() {
  return [
    ...cab(),
    ...bunker(),
    ...t11Lamps().map((q) =>
      move(q, q.id.startsWith('t11:lamp:1:') ? -shift : shift),
    ),
    ...sides.flatMap((s) => [
      t7Side(s),
      tank(s),
      move(t11WaterNeck(s), 0, cityOffsets.t7.water),
      move(pipes(s), 0, -T7_LOWER),
      shroud(s),
    ]),
    ...boiler().map((q) => move(q, 0, -T7_LOWER)),
    ...fittings().map((q) => move(q, 0, -T7_LOWER)),
  ];
}

function cab() {
  const [rear, frontWall] = t11CabEnds(0.12);
  return [
    move(rear, cabRear - T11.cabRear, drop),
    move(frontWall, cabFront - T11.cabFront, drop),
    ...sides.map((s) => move(t11CabDoor(s), entry, drop)),
    t11Part(
      'cab-roof',
      t11CabRoof(cabRear - 0.09, cabFront + 0.17, 1.39, 3.65 + drop, 0.25),
    ),
    t11Part('ventilator', [
      box(-3.06, -0.5, 3.85 + drop, 0.62, 1, 0.17, black),
    ]),
    t11Part(
      'ventilator-roof',
      t11CabRoof(-3.11, -2.39, 0.56, 4.02 + drop, 0.05),
    ),
    t11Part('cab-interior', [
      box(cabFront - 0.42, -0.62, deckTop, 0.42, 1.24, 0.96, black),
      tube(
        p(cabFront - 0.44, -0.26, 1.81),
        p(cabFront - 0.44, -0.26, 2.52),
        0.032,
        green,
      ),
    ]),
  ];
}

function bunker() {
  return t11CoalBunker().map((part) => {
    if (part.id === 't11:bunker-rear-footboard') return move(part, shift, drop);
    return {
      ...move(part, shift, drop),
      shapes: part.shapes.map((shape) => {
        if (shape.kind !== 'surface') return shape;
        return {
          ...shape,
          points: shape.points.map((q) =>
            q.x < T11.cabRear - 0.1
              ? q
              : { ...q, x: q.x + cabRear - T11.cabRear - shift },
          ),
        };
      }),
    };
  });
}

function t7Side(s: number) {
  const y = s * 1.235;
  const wall = (x: number, z: number, w: number, h: number) =>
    box(x, y - 0.035, z, w, 0.07, h, green);
  return move(
    t11Part('cab-side:' + s, [
      wall(cabRear, 1.56, doorRear - cabRear, 2.09),
      wall(doorFront, 1.56, cabFront - doorFront, 1.22),
      wall(doorRear, 3.47, cabFront - doorRear, 0.18),
      wall(doorFront, 2.78, 0.06, 0.69),
      wall(doorFront + 0.435, 2.78, 0.15, 0.69),
      wall(doorFront + 0.96, 2.78, cabFront - doorFront - 0.96, 0.69),
      ...roundedWindow(doorFront + 0.06, y),
      ...roundedWindow(doorFront + 0.585, y),
      ...[doorRear - 0.02, doorFront + 0.02].map((x) =>
        tube(p(x, s * 1.31, 1.56), p(x, s * 1.31, 2.79), 0.021, green),
      ),
      ...lining(doorFront + 0.07, cabFront - 0.055, s * 1.275, 1.73, 2.68),
    ]),
    0,
    drop,
  );
}

function tank(s: number) {
  const y = s * 0.97;
  const top = T11.tankTopZ + cityOffsets.t7.water;
  return t11Part('water-tank:' + s, [
    box(
      cabFront,
      y - 0.3,
      deckTop,
      tankFront - cabFront,
      0.6,
      top - deckTop,
      green,
    ),
    box(cabFront, y - 0.315, top, 2.225 - cabFront, 0.63, 0.04, green),
    ...lining(cabFront + 0.085, 2.114, s * 1.275, deckTop + 0.08, top - 0.084),
    ...[1.64, 1.98].map((z) =>
      tube(p(-4.06, s * 1.3, z), p(-3.89, s * 1.3, z), 0.022, green),
    ),
  ]);
}

function boiler() {
  const axis = (x: number) => p(x, 0, 2.27);
  return [
    t11Part('boiler', [
      tube(axis(cabFront - 0.02), axis(seam), 0.68, green),
      ...[-1.12, -0.36, 0.16, 1.23, seam - 0.07].map((x) =>
        tube(axis(x), axis(x + 0.042), 0.693, T11.greenLight),
      ),
    ]),
    smokeChamber(axis),
    move(
      t11Part('smokebox-door', t11SmokeboxDoor()),
      front - 4.5,
      2.27 - T11.boilerZ,
    ),
  ];
}

function fittings() {
  const dome = (z: number) => p(2.38, 0, z);
  return [
    chimney(),
    move(cabFittings(), setback),
    t11Part('steam-dome', [
      tube(dome(2.85), dome(3.02), 0.403, green),
      tube(dome(3.02), dome(3.54), 0.36, green),
      ...[0.35, 0.324, 0.267, 0.19].map((r, i) =>
        tube(dome(3.54 + i * 0.034), dome(3.574 + i * 0.034), r, green),
      ),
    ]),
    t11Part('sand-box', [
      box(citySand.t7.x - 0.32, -0.325, 2.81, 0.64, 0.65, 0.23, green),
    ]),
    valves(),
  ];
}

function pipes(s: number) {
  const y = s * 0.71;
  return t11Part('steam-pipes:' + s, [
    tube(p(cabFront + 0.02, y, 2.61), p(front - 0.1, y, 2.61), 0.021, green),
    ...[cabFront + 0.12, -0.58, 0.07, 1.24, 2.52, front - 0.16].map((x) =>
      tube(p(x, s * 0.53, 2.61), p(x, y, 2.61), 0.022, black),
    ),
    tube(p(0.64, s * 0.31, 3), p(0.94, y, 2.47), 0.037, green),
  ]);
}

const boardProfile = [
  [-4.14, floor, -2.77, floor],
  [-2.77, floor, bend, floor],
  [bend, floor, cabFront, deckTop],
  [cabFront, deckTop, tankFront, deckTop],
  [tankFront, deckTop, deckEnd, deckTop],
];
const sheet = 0.075;

function runningBoard() {
  return t11Part('running-board', [
    ...boardProfile.flatMap(([x, z, end, h]) => boardSection(x, z, end, h)),
    box(deckEnd, -0.74, 1.18, 3.7 - deckEnd, 1.48, 0.036, black),
    box(3.7, -1.3, 1.18, 4.21 - 3.7, 2.6, 0.036, black),
    box(deckEnd - 0.04, -0.74, 1.18, 0.04, 1.48, deckTop - sheet - 1.18, black),
  ]);
}

function boardSection(x: number, z: number, end: number, h: number) {
  const profile: [number, number][] = [
    [x, z - sheet],
    [end, h - sheet],
    [end, h],
    [x, z],
  ];
  if (x >= tankFront) return extrude(profile, -1.32, 2.64, black);
  if (x >= -2.77 && x < cabFront) return wheelCover(profile, x, end);
  return boardPlate(profile, -1.27, 2.54);
}

function boardPlate(profile: [number, number][], y: number, width: number) {
  const top = profile.slice(2);
  return extrude(profile, y, width, red).map((face) =>
    face.points.every((v) => top.some(([x, z]) => x === v.x && z === v.z))
      ? { ...face, color: black }
      : face,
  );
}

function chimney() {
  const at = (z: number) => p(g.chimney, 0, z);
  return t11Part('chimney', [
    tube(at(2.9), at(3.02), 0.257, black),
    tube(at(3.02), at(3.33), 0.17, black),
    tube(at(3.29), at(3.36), 0.205, black),
    ...Array.from({ length: 7 }, (_, i) =>
      tube(at(3.36 + i * 0.1), at(3.46 + i * 0.1), 0.175 + i * 0.01, black),
    ),
    tube(at(4.06), at(g.height + T7_LOWER), 0.261, black),
    tube(
      at(g.height + T7_LOWER),
      at(g.height + T7_LOWER + 0.003),
      0.19,
      0x040405,
    ),
  ]);
}

function shroud(s: number) {
  const edge = (x: number) => [
    p(x, s * 0.54, 2.28),
    p(x, s * 0.72, 2.28),
    p(x - 0.055, s * 1.065, 1.6),
    p(x - 0.055, s * 1.065, 1.275),
    p(x - 0.055, s * 0.54, 1.275),
  ];
  const a = edge(seam + 0.69),
    b = edge(seam + 0.055);
  return t11Part('cylinder-shroud:' + s, [
    surface(a, black),
    surface([...b].reverse(), black),
    ...[0, 1, 2].map((i) => surface([a[i], a[i + 1], b[i + 1], b[i]], black)),
    tube(b[2], a[2], 0.018, black),
  ]);
}
function cabFittings() {
  const bell = (z: number) => p(-0.49, 0.5, z);
  const whistle = (z: number) => p(-0.5, -0.46, z);
  return t11Part('cab-fittings', [
    box(-0.69, 0.39, 3.54, 0.32, 0.22, 0.046, black),
    tube(bell(3.58), bell(3.63), 0.121, black),
    tube(bell(3.63), bell(3.77), 0.094, black),
    tube(bell(3.77), bell(3.81), 0.067, black),
    tube(bell(3.81), bell(3.86), 0.026, T11.brass),
    tube(whistle(2.74), whistle(3.65), 0.036, black),
    tube(whistle(3.65), whistle(3.84), 0.052, T11.brass),
    tube(whistle(3.84), whistle(3.89), 0.026, T11.brass),
  ]);
}

function crossmember(x: number) {
  const top = x > deckEnd ? 1.18 : (x < bend ? floor : deckTop) - sheet;
  return box(x, -0.57, 0.81, 0.14, 1.14, top - 0.81, darkRed);
}

function smokeChamber(axis: (x: number) => ReturnType<typeof p>) {
  return t11Part('smokebox', [
    tube(axis(seam), axis(front), 0.697, black),
    box(
      deckEnd,
      -0.49,
      1.216 + T7_LOWER,
      front - deckEnd,
      0.98,
      0.91 - T7_LOWER,
      black,
    ),
    ...[seam, front - 0.05].map((x) =>
      tube(axis(x), axis(x + 0.05), 0.715, black),
    ),
  ]);
}

function valves() {
  return move(
    t11Part(
      'safety-valves',
      sides.flatMap((s) => [
        tube(
          p(-0.49, s * 0.13, 2.91),
          p(-0.49, s * 0.13, 3.3),
          0.056,
          T11.brass,
        ),
        tube(p(-0.56, s * 0.13, 3.3), p(-0.19, s * 0.13, 3.3), 0.025, black),
      ]),
    ),
    setback,
  );
}

function wheelCover(profile: [number, number][], x: number, end: number) {
  return [
    ...boardPlate(profile, -0.7, 1.4),
    ...sides.flatMap((s) => boardPlate(profile, s * 1.09 - 0.18, 0.36)),
    ...sides.flatMap((s) =>
      box(x, s * 0.805 - 0.105, deckTop - sheet, end - x, 0.21, sheet, black),
    ),
    ...(x === -2.77
      ? sides.map((s) =>
          box(
            x,
            s * 0.805 - 0.105,
            floor - sheet,
            0.03,
            0.21,
            deckTop - floor,
            black,
          ),
        )
      : []),
  ];
}
