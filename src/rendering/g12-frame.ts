import { sideBoards } from './loco-running-boards';
import { g12Lamp } from './g12-anchors';
import { g12 as g, cabFrameTop, ironBlack, part, sides } from './g12-spec';
import { LOCO_PAINT as c } from './loco-paint';
import { point as p, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { t161Gear } from './t161-gear';
import { t11Wheel } from './t11-wheel';
import { G81 } from './g81-spec';
import { endBeam } from './g81-frame';
import {
  COUPLING_PIVOT_INSET,
  screwCouplingPart,
} from './screw-coupling-model';
import { lamp, g81LampPosition } from './g81-details';

function idleAxle(x: number, rotation: number, moving: boolean) {
  const parent = x < 0 ? 'tender' : 'engine';
  const wheels = sides.flatMap((s) =>
    t11Wheel(x, 0.5, s, false, (rotation * g.radius) / 0.5, !moving),
  );
  const parts: Part[] = wheels.map((w) => ({
    ...w,
    id: w.id.replace('t11:', 'g12:'),
    parent: 'g12:' + parent,
  }));
  if (!moving)
    parts.push(
      part(
        'axle:' + x,
        [tube(p(x, -0.78, 0.5), p(x, 0.78, 0.5), 0.084, c.darkRed)],
        parent,
        { centre: p(x, 0, 0.5) },
      ),
    );
  return parts;
}
export function g12Gear(rotation: number, moving: boolean) {
  const parts = t161Gear(rotation, g, moving)
    .filter((w) => w.id !== 't161:air-tank')
    .map((w) => ({
      ...w,
      anchors: w.id.startsWith('t161:cylinder:') ? undefined : w.anchors,
      id: w.id.replace('t161:', 'g12:'),
      parent: 'g12:engine',
      origin: p(w.origin.x + g.drive, w.origin.y, w.origin.z),
    }));
  return [
    ...parts,
    ...[g.leading, ...g.tender].flatMap((x) => idleAxle(x, rotation, moving)),
  ];
}
function frameSide(s: number) {
  const y = s * 0.59 - 0.065;
  return [
    box(-2.4675, y, 0.99, 11.06, 0.13, 0.21, c.red),
    box(-2.4675, y, 1.2, 9.81, 0.13, 0.29, c.darkRed),
    box(-0.8, y, 1.48, 7.36, 0.13, 0.142, c.red),
    tube(p(-0.78, s * 0.78, 1.76), p(5.96, s * 0.78, 1.76), 0.078, c.black),
    ...[1.16, 2.92, 4.96].map((x) =>
      box(x, s * 0.78 - 0.06, 1.53, 0.1, 0.12, 0.46, c.darkRed),
    ),
    box(-1.32, y, 0.51, 7.77, 0.13, 0.12, c.red),
    ...g.axles.flatMap((x) => [
      box(x + g.drive - 0.18, y, 0.61, 0.36, 0.13, 0.4, c.red),
      box(x + g.drive - 0.36, y - 0.025, 1.38, 0.72, 0.18, 0.19, c.darkRed),
      box(x + g.drive - 0.785, s * 0.79 - 0.05, 0.45, 0.07, 0.1, 0.79, c.black),
      tube(
        p(x + g.drive - 0.75, s * 0.59, 1.21),
        p(x + g.drive - 0.75, s * 0.84, 1.21),
        0.05,
        c.red,
      ),
    ]),
    box(8.35, s * 0.79 - 0.04, 0.08, 0.08, 0.08, 0.89, c.red),
    tube(p(8.39, s * 0.79, 0.28), p(8.09, s * 0.6, 1), 0.033, c.red),
    box(-2.46, s * 1.22 - 0.06, 1.39, 1.67, 0.12, cabFrameTop - 1.39, c.red),
  ];
}
function leadingTruck() {
  return part(
    'leading-truck',
    [
      box(7.06, -0.47, 0.57, 1.02, 0.94, 0.25, c.darkRed),
      tube(p(7.2, 0, 0.7), p(7.2, 0, 1.06), 0.124, c.black),
      ...sides.flatMap(leadingSide),
    ],
    'engine',
    { pivot: p(7.2, 0, 1.04) },
  );
}
function dragBox() {
  return part('drag-box', [
    box(-2.46, -0.57, 0.895, 0.48, 1.14, 0.073, c.darkRed),
    box(-2.46, -0.57, 1.112, 0.48, 1.14, 0.093, c.red),
    tube(p(-2.27, 0, 0.872), p(-2.27, 0, 1.25), 0.086, c.motion),
    ...sides.map((s) =>
      box(-2.45, s * 0.53 - 0.046, 0.965, 0.45, 0.092, 0.15, c.darkRed),
    ),
  ]);
}
function pistonGuard(
  x: number,
  y: number,
  z: number,
  length: number,
  slope = 0,
) {
  const at = (d: number) => p(x + d, y, z + d * slope);
  return [
    tube(at(0), at(0.064), 0.151, c.black),
    tube(at(0.062), at(0.128), 0.112, c.black),
    tube(at(0.12), at(length), 0.079, ironBlack),
    tube(at(length - 0.049), at(length + 0.008), 0.091, c.black),
    tube(at(length + 0.007), at(length + 0.019), 0.067, c.black),
  ];
}
function lowerCover(x: number, s: number) {
  const at = (d: number, z: number) =>
    p(x + d, s * (1.488 - (z - 1.6) * 0.23), z);
  const side = (d: number) =>
    surface(
      [
        p(x + d, s * 0.8, 1.6),
        at(d, 1.6),
        at(d, 1.99),
        p(x + d, s * 0.8, 1.99),
      ],
      c.green,
    );
  const rim = [
    at(-0.353, 1.662),
    at(0.353, 1.662),
    at(0.353, 1.931),
    at(-0.353, 1.931),
  ];
  return [
    side(-0.456),
    side(0.456),
    surface(
      [at(-0.456, 1.6), at(0.456, 1.6), at(0.456, 1.99), at(-0.456, 1.99)],
      c.greenLight,
    ),
    ...rim.map((a, i) => tube(a, rim[(i + 1) % 4], 0.009, G81.lining)),
    ...cylinderBolts(x, s),
  ];
}
function cylinderBolts(x: number, s: number) {
  return [
    tube(p(x, s * 1.46, 1.09), p(x, s * 1.53, 1.09), 0.103, c.motion),
    ...[-0.31, 0, 0.31].map((d) =>
      tube(
        p(x + d, s * 1.436, 1.482),
        p(x + d, s * 1.523, 1.482),
        0.031,
        c.black,
      ),
    ),
  ];
}
function reservoir(s: number) {
  const rear = -0.78,
    front = g.drive + g.axles[1] + g.radius;
  const y = s * 1.115,
    at = (x: number) => p(x, y, 1.719);
  return part(s > 0 ? 'driver-reservoir' : 'fireman-reservoir', [
    tube(at(rear + 0.069), at(front - 0.069), 0.247, c.red),
    ...[rear, front].flatMap((x, i) => {
      const d = i ? -1 : 1;
      return [
        tube(at(x + d * 0.038), at(x + d * 0.07), 0.25, c.darkRed),
        tube(at(x), at(x + d * 0.038), 0.217, c.red),
        tube(
          at(x + d * 0.012),
          p(x + d * 0.012, s * 0.78, 1.76),
          0.036,
          c.darkRed,
        ),
      ];
    }),
    ...[rear + 0.292, front - 0.292].flatMap((x) => [
      tube(at(x - 0.034), at(x + 0.034), 0.255, c.darkRed),
      box(x - 0.034, y - 0.247, 1.753, 0.068, 0.494, 0.227, c.darkRed),
      box(x - 0.09, y - 0.257, 1.932, 0.18, 0.514, 0.052, c.red),
    ]),
  ]);
}
function cylinderFittings(s: number) {
  const x = g.drive + 4.51,
    y = s * 1.14;
  return part(
    'cylinder-casing:' + s,
    [
      ...lowerCover(x, s),
      box(x - 0.49, y - 0.34, 1.53, 0.98, 0.68, 0.085, c.green),
      box(x - 0.5, y - 0.355, 1.592, 1, 0.71, 0.027, c.black),
      box(x - 0.44, y - 0.24, 0.36, 0.88, 0.48, 0.21, c.green),
      box(x - 0.47, y - 0.27, 0.34, 0.94, 0.54, 0.04, c.black),
      box(x - 0.39, s * 0.67 - 0.13, 0.98, 0.78, 0.26, 0.49, c.darkRed),
      ...sides.flatMap((d) => cylinderEnd(x, y, d)),
      ...pistonGuard(x + 0.55, y, 0.88, 0.79),
      tube(p(x + 0.55, y, 1.32), p(x + 0.64, y, 1.32), 0.121, c.motion),
      tube(p(x + 0.64, y, 1.32), p(x + 0.8, y, 1.32), 0.055, c.black),
      tube(p(x - 0.4, y, 0.281), p(x + 0.4, y, 0.281), 0.018, c.motion),
    ],
    'engine',
    { drain: p(x + 0.412, y, 0.18) },
  );
}
function runningBoard(deck: ReturnType<typeof box>) {
  return { ...deck, faceStyles: { zMax: { color: c.black } } };
}
function frontApron() {
  const x = (z: number) => 7.98 - ((z - 1.23) * 0.5) / 0.94;
  const at = (s: number, z: number, lip = 0) => p(x(z) - lip, s * 0.53, z);
  return [
    surface([at(-1, 1.23), at(1, 1.23), at(1, 2.17), at(-1, 2.17)], c.black),
    ...sides.map((s) =>
      surface(
        [at(s, 1.23), at(s, 2.17), at(s, 2.17, 0.06), at(s, 1.23, 0.06)],
        c.black,
      ),
    ),
    ...[1.49, 1.94].map((z) =>
      box(x(z) - 0.02, -0.31, z, 0.22, 0.62, 0.032, ironBlack),
    ),
  ];
}
function insideCylinder() {
  return part('inside-cylinder', [
    ...frontApron(),
    tube(p(6.26, 0, 1.436), p(7.4, 0, 1.664), 0.32, c.black),
    tube(p(7.38, 0, 1.66), p(7.47, 0, 1.678), 0.34, c.black),
    tube(p(7.47, 0, 1.678), p(7.51, 0, 1.686), 0.291, c.black),
    ...pistonGuard(7.51, 0, 1.686, 0.67, 0.2),
  ]);
}
export function chassis() {
  return [
    leadingTruck(),
    ...sides.map(reservoir),
    ...sides.map(cylinderFittings),
    dragBox(),
    part('frame', [
      ...sides.flatMap(frameSide),
      box(-2.45, -1.23, cabFrameTop, 1.6, 2.46, 1.679 - cabFrameTop, c.black),
      ...sideBoards(
        runningBoard(box(-0.8, -1.4, 1.98, 8.15, 2.8, 0.06, c.red)),
        0.74,
      ),
      runningBoard(box(7.33, -1.36, 1.18, 1.3, 2.72, 0.05, c.red)),
      box(7.31, -1.36, 1.22, 0.045, 2.72, 0.78, c.black),
      box(5.85, -0.59, 1.19, 1.46, 1.18, 1.05, c.black),
      ...sides.map((s) =>
        tube(
          p(8.35, s * 0.722, 1.21),
          p(7.31, s * 0.722, 2.02),
          0.044,
          c.black,
        ),
      ),
      tube(p(-2.27, 0, 1.04), p(-2.85, 0, 1.04), 0.073, c.black),
    ]),
    insideCylinder(),
  ];
}
export function ends(end: number, lights: boolean) {
  const parent = end > 0 ? 'engine' : 'tender',
    x = end * g.beam;
  const coupling = part(
    'coupling:' + end,
    screwCouplingPart('hang').shapes,
    parent,
  );
  const result = [
    part('beam:' + end, endBeam(x, end), parent),
    {
      ...coupling,
      origin: p(end * (g.length / 2 - COUPLING_PIVOT_INSET)),
      yaw: end > 0 ? 0 : Math.PI,
    },
  ];
  if (lights)
    for (const s of sides) {
      result.push(...lightPair(end, s, parent));
    }
  return result;
}

function lightPair(end: number, s: number, parent: string) {
  const l = lamp(end, s),
    at = g12Lamp(end, s),
    from = g81LampPosition(end, s);
  const bracket = part(
    'lamp-bracket:' + end + ':' + s,
    [
      box(
        at.x - 0.08,
        at.y - 0.085,
        at.z - 0.23,
        end > 0 ? 0.16 : 0.33,
        0.17,
        0.035,
        c.black,
      ),
      box(at.x - 0.054, at.y - 0.052, 1.18, 0.108, 0.104, at.z - 1.38, c.black),
    ],
    parent,
  );
  return [
    bracket,
    {
      ...l,
      parent: 'g12:' + parent,
      id: l.id.replace('g81:', 'g12:'),
      origin: p(at.x - from.x, at.y - from.y, at.z - from.z),
    },
  ];
}

function leadingSide(s: number) {
  return [
    box(7.04, s * 0.53 - 0.06, 0.56, 0.99, 0.12, 0.17, c.red),
    box(g.leading - 0.16, s * 0.53 - 0.103, 0.36, 0.32, 0.206, 0.32, c.darkRed),
    box(g.leading - 0.3, s * 0.53 - 0.065, 0.73, 0.6, 0.13, 0.09, c.red),
    box(g.leading - 0.08, s * 0.53 - 0.078, 0.82, 0.16, 0.156, 0.18, c.black),
  ];
}

function cylinderEnd(x: number, y: number, d: number) {
  return [
    tube(p(x + d * 0.47, y, 0.88), p(x + d * 0.508, y, 0.88), 0.423, c.motion),
    tube(p(x + d * 0.36, y, 0.35), p(x + d * 0.36, y, 0.235), 0.037, 0x927449),
    tube(
      p(x + d * 0.36, y, 0.235),
      p(x + d * 0.36 + 0.052, y, 0.18),
      0.023,
      c.motion,
    ),
    box(x + d * 0.47 - 0.02, y - 0.362, 1.03, 0.04, 0.724, 0.62, c.black),
  ];
}
