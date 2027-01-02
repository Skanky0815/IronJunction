import { bisselFrame } from './p1-bissel';
import { ruhrBand, ruhrWheelPanel } from './p1-lining';
import { marschRunningGear } from './g2-running';
import { goodsRods, goodsPoints } from './g51-motion';
import { outsideGear } from './g54-gear';
import { insideGear } from './s1-inside-gear';
import { compoundBoard, compoundCylinder } from './p32-compound';
import {
  S1,
  G1,
  isG4,
  G51,
  G54,
  G43,
  G2,
  P1,
  P2M,
  P31M,
  P32,
  type SingleLeadingGear,
} from '../shared/s1-geometry';
import { point, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { axles } from './g3-wheels';
import { g81Wheel } from './g81-wheel';
import { g81Phase } from './g81-motion-points';
import { flutedRod } from './p8-running-gear';
import { sidePrism } from './g3-shapes';
import { ends } from './g3-frame';

const redFrames = new Set<SingleLeadingGear>([P1, G1, G2, G51, G54]);
const S1_REST = -1.65;

function spokes(g: SingleLeadingGear, driven: boolean) {
  if (!driven) return 10;
  if (g === G1 || isG4(g) || g === G51 || g === G54) return 14;
  return g === P1 || g === G2 ? 16 : 20;
}

function wheelBuilder(g: SingleLeadingGear, phase: number, moving: boolean) {
  return (x: number, r: number, parent: string, driven = false) =>
    [-1, 1].flatMap((s) =>
      g81Wheel(
        x,
        r,
        s,
        driven,
        (phase * g.radius) / r,
        !moving,
        spokes(g, driven),
      ).map((p) => ({ ...p, parent: 'g3:' + parent })),
    );
}

export function s1Wheels(
  rotation: number,
  moving: boolean,
  g: SingleLeadingGear = S1,
) {
  const phase = rotation + S1_REST;
  const wheel = wheelBuilder(g, phase, moving);
  return [
    ...(g === G2 ? wheel(G2.trailing, G2.trailingRadius, 'engine') : []),
    ...g.drivers.flatMap((x) => wheel(x, g.radius, 'engine', true)),
    ...(g.leading === undefined
      ? []
      : wheel(g.leading, g.leadingRadius, 'engine')),
    ...g.tenderAxles.flatMap((x) => wheel(x, g.tenderRadius, 'tender')),
    ...[-1, 1].flatMap((s) => [
      ...rods(s, rotation, g),
      g === G54 || g === G43
        ? outsideGear(s, phase, g === G43 ? G43 : G54)
        : insideGear(s, phase, g),
    ]),
  ];
}

export function s1RodPoints(
  s: number,
  phase: number,
  g: SingleLeadingGear = S1,
) {
  if (g === G51 || g === G54 || isG4(g))
    return goodsPoints(s, phase + S1_REST, g);
  const rotation = phase + S1_REST;
  const a = g81Phase(s, rotation),
    crank = g.stroke / 2;
  const [rear, pin] = g.drivers.map((x) =>
    point(x + crank * Math.cos(a), s * 1.01, g.radius + crank * Math.sin(a)),
  );
  const y = s * 1.14;
  const drive = g === P32 || g === G1 || g === G2 ? rear : pin;
  const length = g === G2 ? 2.19 : g === G1 ? 2.23 : g === P32 ? 2.68 : 1.7;
  const shoe = point(
    drive.x + Math.sqrt(length ** 2 - (drive.z - g.radius) ** 2),
    y,
    g.radius,
  );
  return { rear, drive, pin, shoe };
}

function crossheadShoe(p: ReturnType<typeof point>) {
  const { x, y, z } = p;
  return box(x - 0.11, y - 0.08, z - 0.09, 0.22, 0.16, 0.18, c.gearSteel);
}
function rods(s: number, rotation: number, g: SingleLeadingGear) {
  if (g === G51 || g === G54 || isG4(g))
    return goodsRods(s, rotation + S1_REST, g);
  const { rear, pin, shoe } = s1RodPoints(s, rotation, g);
  const y = shoe.y,
    drive = g === P32 || g === G1 || g === G2 ? rear : pin;
  const piston = point(g === G1 ? 4.65 : g === P32 ? 3.26 : 5.52, y, g.radius);
  return [
    g3Part('coupling-rods:' + s, flutedRod(rear, pin, s, 0.06, c.gearSteel)),
    g3Part('connecting-rod:' + s, [
      ...flutedRod({ ...drive, y }, shoe, s, 0.07, c.gearSteel),
      ...[rear, pin].map((p) =>
        tube(
          { ...p, y: s * 0.84 },
          { ...p, y: p === drive ? s * 1.22 : s * 1.08 },
          0.09,
          c.red,
        ),
      ),
      tube(shoe, piston, 0.04, c.gearSteel),
      crossheadShoe(shoe),
    ]),
  ];
}

function cylinders(s: number, g: SingleLeadingGear) {
  if (g === P32) return compoundCylinder(s);
  const at = (x: number) => point(x, s * 1.14, g.radius);
  return [
    ...(g === S1 || g === P2M
      ? []
      : [box(5.52, s * 1.14 - 0.22, 1.04, 0.74, 0.44, 0.18, c.green)]),
    tube(at(5.49), at(6.32), 0.31, c.greenLight),
    ...[5.51, 6.25].flatMap((x) =>
      g === P1 || g === G2
        ? ruhrBand(at, x, 0.325)
        : [tube(at(x), at(x + 0.04), 0.33, c.lining)],
    ),
    tube(at(6.32), at(6.39), 0.245, c.black),
    tube(at(6.39), at(6.46), 0.08, c.brass),
    ...[g.radius - 0.12, g.radius + 0.1].map((z) =>
      box(4.19, s * 1.14 - 0.06, z, 1.31, 0.12, 0.035, c.gearSteel),
    ),
    tube(
      point(6.16, s * 1.14, g.cylinder.z + 0.08),
      point(6.16, s * 1.14, g.cylinder.z),
      0.032,
      c.brass,
    ),
  ];
}

function splasherArc(x: number, g: SingleLeadingGear) {
  const r = g.radius + 0.08;
  const start = Math.asin(
    ((g === G2 ? 1.33 : g === G51 || g === G54 ? 1.31 : 1.22) - g.radius) / r,
  );
  return Array.from({ length: 19 }, (_, i) => {
    const a = start + (i * (Math.PI - 2 * start)) / 18;
    return [x + r * Math.cos(a), g.radius + r * Math.sin(a)] as [
      number,
      number,
    ];
  });
}

export function splasher(x: number, s: number, g: SingleLeadingGear) {
  const arc = splasherArc(x, g);
  const p = (i: number, y: number) => point(arc[i][0], s * y, arc[i][1]);
  const inner = s > 0 ? 0.66 : 0.89,
    outer = s > 0 ? 0.89 : 0.66;
  return [
    ...sidePrism(arc, s > 0 ? 0.92 : -0.89, s > 0 ? 0.89 : -0.92, c.green),
    ...(g === P1 || g === G2
      ? ruhrWheelPanel(x, s, g.radius, g === G2 ? 1.398 : 1.335)
      : []),
    ...arc
      .slice(1)
      .flatMap((_, i) => [
        surface(
          [p(i, inner), p(i, outer), p(i + 1, outer), p(i + 1, inner)],
          c.green,
        ),
        ...(g === P1 || g === G2
          ? []
          : [tube(p(i, 0.924), p(i + 1, 0.924), 0.014, c.lining)]),
      ]),
  ];
}

const marschBoard = [
  [0.4, 1.23],
  [0.6, 1.23],
  [0.71, 1.36],
  [5.08, 1.36],
  [5.21, 1.23],
  [6.36, 1.23],
  [6.41, 1.19],
];
const ruhrBoard = [
  [0.446, 1.28],
  [5.55, 1.28],
  [5.65, 1.19],
  [6.36, 1.19],
];
const passengerBoard = [
  [0.4, 1.23],
  [0.45, 1.23],
  [0.47, 1.46],
  [3.36, 1.46],
  [3.41, 1.42],
  [3.46, 1.26],
  [3.51, 1.23],
  [6.38, 1.23],
  [6.59, 1.19],
  [6.72, 1.19],
];
const standardBoard = [
  [0.4, 1.23],
  [0.92, 1.23],
  [0.92, 1.49],
  [3.22, 1.49],
  [3.52, 1.29],
  [6.38, 1.29],
  [6.59, 1.19],
  [6.72, 1.19],
];
function boardEdge(i: number, s: number, profile: number[][]) {
  const [x, z] = profile[i],
    [next, top] = profile[i + 1];
  const y = s * 1.34;
  const depth = profile !== standardBoard ? 0.1 : 0.075;
  if (x === next)
    return box(x - 0.037, y - 0.015, z - 0.075, 0.037, 0.03, top - z, c.red);
  const points = [
    point(x, y, z),
    point(x, y, z - depth),
    point(next, y, top - depth),
    point(next, y, top),
  ];
  return surface(s > 0 ? points.reverse() : points, c.red);
}

function board(s: number, profile: number[][]) {
  const at = (i: number, y: number, dz = 0) =>
    point(profile[i][0], s * y, profile[i][1] + dz);
  const inner = s > 0 ? 1.34 : 0.92,
    outer = s > 0 ? 0.92 : 1.34;
  return profile
    .slice(1)
    .flatMap((_, i) => [
      surface(
        [at(i, inner), at(i, outer), at(i + 1, outer), at(i + 1, inner)],
        c.black,
      ),
      boardEdge(i, s, profile),
      ...(profile !== standardBoard
        ? []
        : [tube(at(i, 1.345), at(i + 1, 1.345), 0.016, c.lining)]),
    ]);
}

export function brakes(s: number, g: SingleLeadingGear) {
  const p = (x: number, z: number) => point(x, s * 0.94, z);
  return [
    tube(
      p(g === G2 ? 1.65 : -0.49, 0.45),
      p(g === G2 ? 5.45 : g === G1 ? 4.7 : 3.96, 0.29),
      0.028,
      c.darkRed,
    ),
    ...g.drivers.flatMap((x) => [
      tube(
        p(x + g.radius, 0.31),
        p(x + g.radius + 0.09, 1.2),
        0.035,
        c.darkRed,
      ),
      box(
        x + g.radius + 0.025,
        s * 0.78 - 0.09,
        0.73,
        0.08,
        0.18,
        0.4,
        redFrames.has(g) || isG4(g) ? c.red : c.black,
      ),
    ]),
  ];
}

function deckBase(g: SingleLeadingGear) {
  if (g === P1 || g === G2) return 1.19;
  return g === S1 ? 1.2 : g === P2M || g === P31M ? 1.16 : 1.14;
}
function frameRails(s: number, g: SingleLeadingGear) {
  const z = deckBase(g);
  return [
    box(g.joint, s * 0.55 - 0.06, 0.67, g.front - g.joint, 0.12, 0.51, c.red),
    box(4.01, s * 0.72 - 0.2, z, 2.4, 0.4, 0.09, c.black),
    box(
      0.42,
      s * 0.55 - 0.06,
      1.18,
      g === S1 ? 5.15 : 2.99,
      0.12,
      g === P1 || g === G2 ? 0.1 : 0.28,
      c.darkRed,
    ),
    ...(g === S1
      ? []
      : [
          box(
            g.joint,
            s * 1.345 - 0.018,
            1.13,
            0.4 - g.joint,
            0.036,
            0.1,
            c.red,
          ),
          box(3.41, s * 0.55 - 0.06, 1.18, 2.16, 0.12, 0.05, c.darkRed),
        ]),
  ];
}

export function driverSprings(s: number, g: SingleLeadingGear) {
  const y = s * 0.55;
  return g.drivers.flatMap((x) => [
    ...[0, 1, 2].map((i) =>
      box(
        x - 0.51 + i * 0.08,
        y - 0.065,
        0.44 - i * 0.044,
        1.02 - i * 0.16,
        0.13,
        0.04,
        redFrames.has(g) || isG4(g) ? c.red : c.darkRed,
      ),
    ),
    box(x - 0.075, y - 0.08, 0.34, 0.15, 0.16, 0.35, c.red),
    ...[-1, 1].map((d) =>
      box(x + d * 0.48 - 0.03, y - 0.05, 0.43, 0.06, 0.1, 0.26, c.red),
    ),
  ]);
}

function side(s: number, g: SingleLeadingGear) {
  return [
    ...frameRails(s, g),
    ...board(
      s,
      g === G2
        ? marschBoard
        : g === P1
          ? ruhrBoard
          : g === S1
            ? standardBoard
            : g === P32
              ? compoundBoard
              : passengerBoard,
    ),
    ...brakes(s, g),
    ...(g === G2 || g === P1 || g === P2M || g === P31M
      ? driverSprings(s, g)
      : []),
    box(g.front - 0.316, s * 0.78 - 0.05, 0.15, 0.08, 0.1, 0.86, c.red),
    ...g.drivers.flatMap((x) => splasher(x, s, g)),
  ];
}

export function s1Frame(g: SingleLeadingGear = S1): Part[] {
  return [
    g3Part('frame', [
      ...axles(g.drivers, g.radius),
      ...(g.leading === undefined ? [] : axles([g.leading], g.leadingRadius)),
      ...(g === G2 ? marschRunningGear() : []),
      ...(g === P1 ? bisselFrame(g.leading) : []),
      box(g.joint, -0.47, 0.87, 1.3, 0.94, 0.32, c.black),
      box(6.36, -1.34, 1.13, g.front - 6.436, 2.68, 0.06, c.black),
      ...[-1, 1].flatMap((s) => side(s, g)),
    ]),
    ...(g === G2 || g === P1 || g === P2M || g === P31M
      ? [
          g3Part('saddle-apron', [
            box(6.18, -0.52, 1.13, 0.23, 1.04, 0.12, c.black),
          ]),
        ]
      : []),
    ...[-1, 1].map((s) => g3Part('cylinder:' + s, cylinders(s, g))),
    ...ends(1, g.front),
    ...ends(-1, g.rear, 0.65),
  ];
}
