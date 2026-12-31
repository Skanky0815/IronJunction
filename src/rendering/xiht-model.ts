import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { cityLayouts } from './t11-layout';
import { T11, t11Part } from './t11-spec';
import { t161Gear } from './t161-gear';
import { smokeboxDoor, steamDome } from './t161-boiler';
import { t11CabEnds, t11CabRoof } from './t11-cab-roof';
import { t11CabDoor } from './t11-cab-door';
import { windowPane } from './t14-cab';
import { t11Lantern } from './t11-lamps';
import { bufferBeam } from './t11-frame';
import { bareSaxonSteel } from './loco-paint';
import { tiltT11Part } from './t11-hinge';
import { t11Opening, type T11Motion } from './t11-motion';
import type { Vec3 } from './modular/assembly';
import { t11WaterLid, t11WaterNeck } from './t11-water-lid';
import { cityOffsets, citySand, xihtInlets } from '../shared/t11-geometry';
import { xiCabLine, xiTankLine } from './xiht-lining';
import { xiFront, xiBunker, xiSteps } from './xiht-details';

import { extrude } from './t11-tank-body';

const g = cityLayouts.xiht;
const d = cityOffsets.xiht;
const { green, greenLight, black, red, darkRed } = T11;
const rear = T11.cabRear - d.extension,
  front = -2.57;
const sides = [-1, 1];
const move = (q: Part, x: number, z = 0) => ({
  ...q,
  origin: p(q.origin.x + x, q.origin.y, q.origin.z + z),
});
function hartmannXiPart(q: Part): Part {
  return {
    ...q,
    shapes: q.shapes.map(bareSaxonSteel),
    base: q.id,
    parent: 't11',
    id: q.id.replace('t161:', 't11:hartmannXi:'),
  };
}
export function hartmannXiGear(rotation: number, moving: boolean) {
  return t161Gear(rotation, g, moving, true)
    .filter((q) => q.id !== 't161:air-tank')
    .map(hartmannXiPart);
}
export const hartmannXiLamp = (end: number, s: number) =>
  p(end > 0 ? 5.34 : -5.61, s * 0.98, 1.455);
export function hartmannXiAnchors() {
  const a: Record<string, Vec3> = {
    'smoke:chimney': p(g.chimney, 0, g.height),
    'motion:drive-axle': p(g.axles[g.driveIndex], 0, g.radius),
    'sand:center': citySand.xiht,
    'coal:fill': xihtInlets.coal,
    'water:left': { ...xihtInlets.water, y: -xihtInlets.water.y },
    'water:right': xihtInlets.water,
    'crew:driver': p(-3.17, 0.73, 1.56),
    'crew:fireman': p(-3.17, -0.73, 1.56),
    'crew:driver-rest': p(-3.85, 0.75, 1.56),
  };
  for (const s of sides) {
    a['crew:' + s] = p(-4.065, s * 1.41, 1.56);
    a['coupling:' + s] = p(s * 5.9, 0, 1.04);
    a['couplingTrigger:' + s] = p(s * 6.1, 0, 1.04);
    g.axles.forEach(
      (x, i) => (a['wheel:' + i + ':' + s] = p(x, s * 0.7175, 0)),
    );
    for (const side of sides) {
      const lamp = hartmannXiLamp(s, side);
      a['buffer:' + s + ':' + side] = p(s * 6.1, side * 0.875, 1.04);
      a['lamp:' + s + ':' + side] = lamp;
      a['light:' + s + ':' + side] = p(lamp.x + s * 0.11, lamp.y, lamp.z);
    }
  }
  return a;
}
function ends(end: number) {
  return [
    { ...bufferBeam(end), origin: p(end * 5.45) },
    ...sides.map((s) => {
      const { x, y, z } = hartmannXiLamp(end, s);
      return t11Part('lamp:' + end + ':' + s, [
        box(x - 0.113, y - 0.102, 1.177, 0.23, 0.204, 0.153, black),
        ...t11Lantern(x, y, z, end),
      ]);
    }),
  ];
}
function frame() {
  return t11Part('frame', [
    box(-5.53, -1.29, 0.9, 0.16, 2.58, 0.28, red),
    box(-5.45, -0.566, 0.47, 10.9, 1.132, 0.71, darkRed),
    box(-5.45, -0.566, 1.18, 10.2, 1.132, 0.13, darkRed),
    box(-4.66, -0.56, 1.31, 5.29, 1.12, 0.168, darkRed),
    box(0.63, -0.56, 1.31, 3.01, 1.12, 0.305, darkRed),
    box(-5.49, -1.31, 1.478, 6.12, 2.62, 0.082, black),
    box(0.63, -1.31, 1.615, 4.12, 2.62, 0.079, black),
    box(0.56, -1.31, 1.478, 0.07, 2.62, 0.216, black),
    box(4.75, -1.28, 1.18, 0.78, 2.56, 0.065, black),
    box(3.64, -0.59, 1.31, 1.29, 1.18, 0.798, black),
    box(-5.44, -1.22, 0.929, 0.79, 2.44, 0.55, red),
    ...sides.flatMap(underframe),
    ...sides.flatMap(xiSteps),
  ]);
}
function underframe(s: number) {
  const y = s * 1.14;
  return [
    ...g.axles.map((x) =>
      box(x - 0.178, s * 0.589 - 0.074, 0.4, 0.356, 0.148, 0.456, red),
    ),
    box(5.23, s * 0.718 - 0.049, 0.114, 0.075, 0.098, 0.847, red),
    tube(p(3.817, y, 0.88), p(4.851, y, 0.88), 0.401, green),
    box(3.835, y - 0.346, 0.94, 1.006, 0.692, 0.675, green),
    ...[3.78, 4.84].flatMap((x) => [
      tube(p(x, y, 0.88), p(x + 0.07, y, 0.88), 0.416, black),
      tube(p(x, y, 1.339), p(x + 0.07, y, 1.339), 0.202, black),
    ]),
    tube(p(4.89, y, 0.88), p(5.315, y, 0.88), 0.061, black),
    tube(p(4.386, s * 0.743, 2.67), p(4.313, y, 1.66), 0.17, black),
    tube(p(-3.71, s * 0.9, 1.314), p(-2.82, s * 0.9, 1.314), 0.132, red),
  ];
}
function cabSide(s: number) {
  const y = s * 1.235;
  const wall = (x: number, w: number, z: number, h: number) =>
    box(x, y - 0.035, z, w, 0.07, h, green);
  return t11Part('cab-side:' + s, [
    wall(rear, 0.26, 1.56, 2.09),
    wall(-3.705, 1.135, 1.56, 1.24),
    wall(-4.425, 1.855, 3.51, 0.14),
    ...[-3.705, -3.19, -2.69].map((x) => wall(x, 0.12, 2.8, 0.71)),
    ...windowPane(s, -3.585, 0.395, 0.71),
    ...windowPane(s, -3.07, 0.38, 0.71),
    ...xiCabLine(s),
    ...[-4.425, -3.705].map((x) =>
      tube(p(x, s * 1.31, 1.56), p(x, s * 1.31, 2.84), 0.022, greenLight),
    ),
    box(-3.72, y - 0.058, 2.733, 1.15, 0.116, 0.039, greenLight),
    ...[-3.601, -3.18].map((x) =>
      tube(p(x, s * 1.299, 2.796), p(x, s * 1.299, 3.519), 0.019, black),
    ),
    box(-3.62, s * 1.326 - 0.071, 3.496, 0.487, 0.142, 0.038, black),
  ]);
}
function cab() {
  return [
    ...t11CabEnds(0.11).map((q, i) =>
      move(q, i ? front - T11.cabFront : -d.extension),
    ),
    ...sides.flatMap((s) => [cabSide(s), move(t11CabDoor(s), -d.cab)]),
    t11Part('cab-roof', [
      ...t11CabRoof(rear - 0.075, front + 0.093, 1.39, 3.65, 0.25),
      box(-4.103, -0.46, 3.855, 0.966, 0.92, 0.159, green),
      ...t11CabRoof(-4.18, -3.064, 0.532, 4.014, 0.066),
    ]),
    t11Part('cab-floor', [
      box(rear, -1.201, 1.56, front - rear, 2.402, 0.043, black),
      box(front - 0.41, -0.607, 1.6, 0.41, 1.214, 1.21, black),
    ]),
    xiBunker(),
  ];
}
const tankProfile: [number, number][] = [
  [front, 1.56],
  [0.56, 1.56],
  [0.56, 1.694],
  [0.814, 1.694],
  [0.814, 1.942],
  [0.899, 2.053],
  [1.297, 2.053],
  [1.391, 1.942],
  [1.391, 1.694],
  [3.391, 1.694],
  [3.391, 2.309],
  [1.337, 2.7],
  [front, 2.7],
];
function tank(s: number) {
  const y = s * 1.059;
  return t11Part('tank:' + s, [
    ...extrude(tankProfile, y - 0.256, 0.512, green),
    ...tankSill(y),
    box(front, y - 0.269, 2.7, 3.907, 0.538, 0.035, greenLight),
    ...extrude(
      [
        [1.337, 2.7],
        [3.391, 2.309],
        [3.391, 2.344],
        [1.337, 2.735],
      ],
      y - 0.269,
      0.538,
      greenLight,
    ),
    ...[front + 0.04, 0.535].map((x) =>
      box(x, s * 1.316 - 0.012, 1.574, 0.029, 0.024, 1.123, greenLight),
    ),
    ...xiTankLine(s),
    tube(p(3.41, s * 1.226, 1.72), p(3.41, s * 1.226, 2.34), 0.021, black),
  ]);
}
function boiler() {
  const axis = (x: number) => p(x, 0, g.boilerZ),
    at = (z: number) => p(g.chimney, 0, z);
  return [
    t11Part('boiler', [
      tube(axis(front - 0.04), axis(3.36), 0.809, green),
      ...[-1.81, -0.722, 0.873, 2.521, 3.306].map((x) =>
        tube(axis(x), axis(x + 0.04), 0.823, black),
      ),
      box(front, -0.58, 2.97, 0.91, 1.16, 0.572, green),
      tube(p(-1.88, 0, 3.42), p(-1.88, 0, 3.83), 0.065, T11.brass),
      box(-0.3, -0.329, 3.408, 0.66, 0.658, 0.612, green),
      ...sides.flatMap(pipes),
    ]),
    move(hartmannXiPart(steamDome()), 0.08),
    t11Part('smokebox', [
      tube(axis(3.36), axis(4.996), 0.866, black),
      tube(axis(4.926), axis(4.996), 0.891, black),
      box(4.843, -0.118, 3.545, 0.231, 0.236, 0.057, black),
      ...t11Lantern(4.96, 0, 3.738),
    ]),
    move(hartmannXiPart(smokeboxDoor()), -0.2),
    xiFront(),
    t11Part('chimney', [
      tube(at(3.516), at(3.711), 0.293, black),
      tube(at(3.711), at(4.353), 0.217, black),
      tube(at(4.353), at(g.height), 0.249, black),
    ]),
  ];
}
function pipes(s: number) {
  const y = s * 0.815;
  return [
    tube(p(front, y, 3.032), p(4.951, y, 3.032), 0.023, greenLight),
    ...[-2.25, -1.16, 0.53, 1.884, 3.3, 4.87].map((x) =>
      tube(p(x, s * 0.664, 3.032), p(x, y, 3.032), 0.024, black),
    ),
    ...[-1, 1].flatMap((d) => [
      tube(
        p(0.03, s * 0.328, 3.744),
        p(0.03 + 0.741 * d, s * 0.788, 2.721),
        0.025,
        black,
      ),
      tube(
        p(0.03 + 0.741 * d, s * 0.788, 2.721),
        p(-0.38 + d * 0.681, s * 0.693, 0.088),
        0.021,
        red,
      ),
    ]),
    tube(p(3.614, s * 0.773, 2.465), p(3.614, s * 0.955, 1.705), 0.066, black),
  ];
}
function hatches(state: T11Motion) {
  return [
    ...sides.map((s) => move(t11WaterLid(s, state.water), 0, d.water)),
    tiltT11Part(
      t11Part(
        'hatch:sand',
        [box(-0.7, -0.35, 0, 0.7, 0.7, 0.045, green)],
        p(0.38, 0, 4.02),
      ),
      'y',
      1.45 * t11Opening(state.sand),
    ),
  ];
}
export function hartmannXiParts(state: T11Motion, chassis: boolean): Part[] {
  return [
    { id: 't11', origin: p(), shapes: [], anchors: hartmannXiAnchors() },
    frame(),
    ...sides.flatMap(ends),
    ...hartmannXiGear(state.rotation, false),
    ...(chassis
      ? []
      : [
          ...cab(),
          ...boiler(),
          ...sides.map(tank),
          ...sides.map((s) => move(t11WaterNeck(s), 0, d.water)),
          ...hatches(state),
        ]),
  ];
}
export function hartmannXiMoving(state: T11Motion, chassis: boolean) {
  return [
    ...hartmannXiGear(state.rotation, true),
    ...(chassis ? [] : hatches(state)),
  ];
}

function tankSill(y: number) {
  return extrude(
    [
      [0.814, 1.694],
      [1.391, 1.694],
      [1.391, 1.825],
      [1.319, 1.754],
      [0.886, 1.754],
      [0.814, 1.825],
    ],
    y - 0.256,
    0.512,
    green,
  );
}
