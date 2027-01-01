import { point, type Part, type Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { deckZ, lamps, lids, schwerinBody, supplyPoint } from './t4m-body';
import { panelContour } from './prussian-panel';
import { t11Anchors } from './t11-anchors';
import { bufferBeam } from './t11-frame';
import { wheelArch } from './t11-wheel-arch';
import { extrude } from './t11-tank-body';
import { t11CrossheadGuide, T11_CROSSHEAD } from './t11-crosshead';
import type { T11Motion } from './t11-motion';
import { T11_MOTION } from './t11-kinematics';
import { cityLayouts } from './t11-layout';
import { couplingRod, connectingRod, valveGear } from './t11-motion-gear';
import { T11, t11Part } from './t11-spec';

import { t11Wheel } from './t11-wheel';

const g = cityLayouts.t4m;

const cylinderOffset = point(g.axles[2] - 0.05);
const sides = [-1, 1];
const end = g.length / 2 - 0.65;
const driveOffset = point(
  g.axles[1] - T11.axles[1],
  0,
  g.radius - T11_MOTION.pistonZ,
);
const drive = {
  ...T11_MOTION,
  axles: g.axles.map((x) => x - driveOffset.x),
  radius: T11_MOTION.pistonZ,
  connectingLength: 2.08,
  slideZ: 1.45,
  combinationLength: 1.18,
  crankRadius: g.stroke / 2,
};
function rods(side: number, rotation: number) {
  return [
    t11Part(
      'coupling-rod:' + side,
      couplingRod(side, rotation, drive, true),
      driveOffset,
    ),
    t11Part(
      'connecting-rod:' + side,
      connectingRod(side, rotation, drive),
      driveOffset,
    ),
    t11Part(
      'heusinger-gear:' + side,
      valveGear(side, rotation, drive),
      driveOffset,
    ),
  ];
}
function mechanism(side: number, rotation: number, moving: boolean) {
  return [
    ...g.axles.flatMap((x) =>
      t11Wheel(x, g.radius, side, true, rotation, !moving, x === g.axles[1]),
    ),
    ...t11Wheel(
      g.leadingAxle,
      g.leadingRadius,
      side,
      false,
      (rotation * g.radius) / g.leadingRadius,
      !moving,
    ),
    ...rods(side, rotation),
  ];
}
function runningGear() {
  const lead = g.leadingAxle;
  return [
    ...g.axles.map((x) =>
      t11Part('axle:' + x, [
        tube(
          point(x, -0.86, g.radius),
          point(x, 0.86, g.radius),
          0.085,
          T11.darkRed,
        ),
      ]),
    ),
    t11Part('adams-axle', [
      tube(
        point(lead, -0.86, g.leadingRadius),
        point(lead, 0.86, g.leadingRadius),
        0.075,
        T11.darkRed,
      ),
      ...[-1, 1].flatMap((s) => [
        box(lead - 0.18, s * 0.55 - 0.07, 0.29, 0.36, 0.14, 0.51, T11.red),
        box(lead - 0.34, s * 0.55 - 0.08, 0.79, 0.68, 0.16, 0.1, T11.darkRed),
        ...balanceBeam(s),
      ]),
    ]),
  ];
}
function balanceBeam(s: number) {
  const y = s * 0.97;
  const a = g.axles[2],
    b = g.leadingAxle;
  return [
    box(a, y - 0.04, 1.45, b - a, 0.08, 0.065, T11.darkRed),
    ...extrude(
      [
        [1.31, 1.51],
        [2.68, 1.51],
        [2.47, 1.63],
        [1.72, 1.63],
      ],
      y - 0.04,
      0.08,
      T11.red,
    ),
    ...[a, (a + b) / 2, b].flatMap((x) => [
      box(x - 0.035, y - 0.033, 1.315, 0.07, 0.066, 0.19, T11.red),
      tube(
        point(x, y - 0.07, 1.49),
        point(x, y + 0.07, 1.49),
        0.051,
        T11.black,
      ),
    ]),
  ];
}
function cylinderCover(s: number) {
  return [
    ...extrude(
      [
        [1.03, 0.256],
        [1.64, 0.256],
        [1.6, 1.12],
        [0.931, 1.292],
      ],
      s > 0 ? 1.32 : -1.465,
      0.145,
      T11.green,
    ),
    ...panelContour(
      [
        [1.09, 0.31],
        [1.58, 0.31],
        [1.54, 1.06],
        [1.01, 1.23],
      ],
      s * 1.472,
      0.047,
    ),
  ];
}
function cylinder(s: number) {
  const axis = (x: number) => point(x, s * 1.12, g.radius);
  return t11Part(
    'cylinder:' + s,
    [
      tube(axis(0.87), axis(1.82), 0.337, T11.black),
      ...[0.87, 1.77].map((x) =>
        tube(axis(x), axis(x + 0.06), 0.35, T11.black),
      ),
      box(0.95, s * 1.12 - 0.25, 0.76, 0.76, 0.5, 0.49, T11.black),
      ...cylinderCover(s),
      box(0.91, s * 1.12 - 0.31, 1.245, 0.83, 0.62, 0.053, T11.black),
    ],
    cylinderOffset,
  );
}
function gear(s: number) {
  const guide = {
    ...T11_CROSSHEAD,
    deck: deckZ - driveOffset.z,
    rear: 0.94,
    front: 1.9,
  };
  const x = drive.pivotX + driveOffset.x,
    z = drive.pivotZ + driveOffset.z;
  return [
    cylinder(s),
    t11Part(
      'cylinder-mount:' + s,
      [box(1.02, s > 0 ? 0.65 : -1.1, 0.78, 0.62, 0.45, 0.45, T11.black)],
      cylinderOffset,
    ),
    t11Part('crosshead-guide:' + s, t11CrossheadGuide(s, guide), driveOffset),
    t11Part('motion-bracket:' + s, [
      box(x - 0.067, s * 1.14 - 0.045, z, 0.134, 0.09, deckZ - z, T11.red),
      tube(point(x, s * 1.05, z), point(x, s * 1.22, z), 0.07, T11.red),
    ]),
    suspension(s),
  ];
}
function suspension(s: number) {
  return t11Part(
    'suspension:' + s,
    g.axles.flatMap((a) => [
      box(a - 0.18, s * 0.595 - 0.09, 0.475, 0.36, 0.18, 0.28, T11.darkRed),
      box(a - 0.34, s * 0.62 - 0.065, 1.12, 0.68, 0.13, 0.083, T11.darkRed),
      ...sides.map((d) =>
        box(
          a + d * 0.225 - 0.03,
          s * 0.6 - 0.07,
          0.49,
          0.06,
          0.14,
          0.67,
          T11.red,
        ),
      ),
    ]),
  );
}
function frameSide(s: number) {
  const y = s * 0.6 - 0.07,
    top = deckZ - 0.055;
  const l = g.leadingAxle - g.leadingRadius - 0.08,
    r = g.leadingAxle + g.leadingRadius + 0.08;
  return [
    box(-3.63, y, 0.47, l + 3.63, 0.14, top - 0.47, T11.red),
    box(-end, y, 0.85, end - 3.63, 0.14, top - 0.85, T11.red),
    box(-4.06, y, 0.68, 0.18, 0.14, 0.22, T11.red),
    ...wheelArch(y, g.leadingAxle, top, g.leadingRadius),
    box(r, y, 0.43, 0.33, 0.14, top - 0.43, T11.red),
    box(r + 0.33, y, 0.9, end - r - 0.33, 0.14, top - 0.9, T11.red),
    box(r + 0.08, s * 0.746 - 0.065, 0.12, 0.064, 0.13, 0.76, T11.red),
    box(r + 0.08, s * 0.746 - 0.085, 0.12, 0.115, 0.17, 0.052, T11.red),
    box(r + 0.31, s * 0.58 - 0.045, 0.67, 0.15, 0.09, 0.38, T11.red),
  ];
}
function platform(s: number) {
  const y = s > 0 ? 0.645 : -1.29;
  return t11Part('running-board:0:' + s, [
    box(-end, y, deckZ - 0.06, end * 2, 0.645, 0.05, T11.red),
    box(-end, y, deckZ - 0.01, end * 2, 0.645, 0.01, T11.black),
    box(-end, s * 1.29 - 0.012, deckZ - 0.073, end * 2, 0.024, 0.044, T11.red),
  ]);
}
function ladder(s: number) {
  return t11Part('steps:' + s, [
    ...[0.32, 0.74, 1.16].map((z) =>
      box(-3.655, s * 1.38 - 0.11, z, 0.47, 0.22, 0.038, T11.red),
    ),
    ...[-3.63, -3.21].flatMap((x) => [
      tube(
        point(x, s * 1.38, 0.31),
        point(x, s * 1.38, deckZ - 0.04),
        0.022,
        T11.red,
      ),
      tube(
        point(x, s * 1.38, deckZ - 0.04),
        point(x, s * 1.21, deckZ - 0.04),
        0.022,
        T11.red,
      ),
    ]),
  ]);
}
function chassis() {
  return [
    t11Part('frame', [
      ...sides.flatMap(frameSide),
      box(-end, -1.27, 0.903, 0.86, 2.54, deckZ - 0.06 - 0.903, T11.red),
      box(end - 0.23, -1.26, 1.18, 0.23, 2.52, deckZ - 0.055 - 1.18, T11.red),
      box(-end, -0.645, deckZ - 0.054, end * 2, 1.29, 0.054, T11.black),
      ...[-3.97, 4.15].map((x) =>
        tube(point(x, -0.86, 0.625), point(x, 0.86, 0.625), 0.217, T11.darkRed),
      ),
    ]),
    ...sides.flatMap((s) => [
      { ...bufferBeam(s), origin: point(s * end) },
      platform(s),
      ladder(s),
      ...gear(s),
    ]),
    ...runningGear(),
  ];
}
function anchor(id: string, q: Vec3) {
  const supply = supplyPoint(id);
  if (supply) return supply;
  if (id === 'smoke:chimney') return point(g.chimney, 0, g.height);
  if (id === 'motion:drive-axle') return point(g.axles[1], 0, g.radius);
  if (id.startsWith('door:')) return point(-3.65, q.y, deckZ);
  if (id === 'crew:1' || id === 'crew:-1')
    return point(-3.42, Math.sign(q.y) * 1.38, 0.778);
  if (id.startsWith('crew:'))
    return point(q.x - 0.34, q.y, q.z + deckZ - T11.cabFloorZ);
  if (id.startsWith('wheel:')) return q;
  const [, e, s] = id.split(':');
  if (/^(lamp|light):/.test(id)) {
    const a = lamps(+e, +s);
    return { ...a, x: a.x + (id.startsWith('light') ? 0.11 * Number(e) : 0) };
  }
  return { ...q, x: q.x + (Math.sign(q.x) * (g.length - T11.length)) / 2 };
}
export function schwerinAnchors() {
  const refs: Record<string, Vec3> = t11Anchors([...g.axles, g.leadingAxle]);
  return Object.fromEntries(
    Object.entries(refs).map(([id, q]) => [id, anchor(id, q)]),
  );
}
function root(): Part {
  return { id: 't11', origin: point(), shapes: [], anchors: schwerinAnchors() };
}
export function schwerinParts(
  motion: T11Motion,
  bare: boolean,
  moving = false,
) {
  return [
    ...(moving ? [] : [root(), ...chassis(), ...(bare ? [] : schwerinBody())]),
    ...(bare ? [] : lids(motion)),
    ...sides.flatMap((s) => mechanism(s, motion.rotation, moving)),
  ];
}
