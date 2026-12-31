import { flatRod } from './flat-rod';
import { berggeistBoiler } from './svt-boiler';
import { point as p, type Part, type Vec3 } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';
import { citySand, svtInlets } from '../shared/t11-geometry';
import { bufferBeam } from './t11-frame';
import { t11Lantern } from './t11-lamps';
import { t11CabRoof } from './t11-cab-roof';
import { t11OvalWindow } from './t11-oval-window';
import { tiltT11Part } from './t11-hinge';
import { t11Opening, type T11Motion } from './t11-motion';
import { t11WheelParts } from './t11-running-gear';
import { t11CrankPin, t11Crosshead, T11_MOTION } from './t11-kinematics';
import { bareSaxonSteel, saxonSteel as steel } from './loco-paint';
import { extrude } from './t11-tank-body';
import { paintedBorder } from './itv-lining';

const g = cityLayouts.svt;
const { green, greenLight, black, red, darkRed } = c;
const sides = [-1, 1],
  half = g.length / 2,
  beam = half - 0.65;
const drive = {
  ...T11_MOTION,
  axles: g.axles,
  radius: g.radius,
  crankRadius: g.stroke / 2,
  pistonZ: 0.694,
  connectingLength: 2.016,
};
export const berggeistLamp = (end: number, s: number) =>
  p(end > 0 ? 3.87 : -4.155, s * (end > 0 ? 0.535 : 0.88), 1.598);
export function berggeistAnchors() {
  const a: Record<string, Vec3> = {
    'smoke:chimney': p(g.chimney, 0, g.height),
    'motion:drive-axle': p(g.axles[1], 0, g.radius),
    'sand:center': citySand.svt,
    'coal:fill': svtInlets.coal,
    'crew:driver': p(-2.59, 0.66, 1.21),
    'crew:fireman': p(-2.59, -0.66, 1.21),
    'crew:driver-rest': p(-3.31, 0.68, 1.21),
  };
  for (const s of sides) {
    a['water:' + (s > 0 ? 'right' : 'left')] = {
      ...svtInlets.water,
      y: s * svtInlets.water.y,
    };
    a['crew:' + s] = p(-3.71, s * 1.37, 1.21);
    a['coupling:' + s] = p(s * (half - 0.2), 0, 1.04);
    a['couplingTrigger:' + s] = p(s * half, 0, 1.04);
    g.axles.forEach(
      (x, i) => (a['wheel:' + i + ':' + s] = p(x, s * 0.7175, 0)),
    );
    for (const side of sides) {
      const l = berggeistLamp(s, side);
      a['buffer:' + s + ':' + side] = p(s * half, side * 0.875, 1.04);
      a['lamp:' + s + ':' + side] = l;
      a['light:' + s + ':' + side] = p(l.x + s * 0.11, l.y, l.z);
    }
  }
  return a;
}
export function berggeistParts(m: T11Motion, chassis: boolean): Part[] {
  return [
    { id: 't11', origin: p(), shapes: [], anchors: berggeistAnchors() },
    frame(),
    ...sides.flatMap(ends),
    ...sides.map(cylinder),
    ...sides.map(brakes),
    ...gear(m.rotation, false),
    ...(chassis
      ? []
      : [...cab(), ...sides.map(tank), ...berggeistBoiler(), ...hatches(m)]),
  ];
}
export function berggeistMoving(m: T11Motion, chassis: boolean) {
  return [...gear(m.rotation, true), ...(chassis ? [] : hatches(m))];
}
function gear(rotation: number, moving: boolean) {
  return [
    ...t11WheelParts(rotation, moving, 'svt').map((q) => ({
      ...q,
      shapes: q.shapes.map(bareSaxonSteel),
    })),
    ...sides.flatMap((s) => rods(s, rotation)),
  ];
}
function rods(s: number, rotation: number) {
  const pins = g.axles.map((x) => t11CrankPin(x, s, rotation, drive));
  const y = s * 1.155,
    cross = t11Crosshead(s, rotation, drive);
  return [
    t11Part('coupling-rod:' + s, [
      ...pins.slice(1).map((b, i) => flatRod(pins[i], b, 0.041, steel)),
      ...pins.flatMap((v, i) => [
        flatRod(
          p(g.axles[i], s * 0.904, g.radius),
          p(v.x, s * 0.904, v.z),
          0.065,
          red,
        ),
        tube(
          p(v.x, s * 0.85, v.z),
          p(v.x, s * (i === 1 ? 1.22 : 1.101), v.z),
          0.074,
          steel,
        ),
      ]),
    ]),
    t11Part('connecting-rod:' + s, [
      flatRod({ ...pins[1], y }, cross, 0.054, steel),
      tube(cross, p(2.83, y, 0.694), 0.036, steel),
      box(cross.x - 0.126, y - 0.071, 0.563, 0.252, 0.142, 0.262, steel),
      tube(p(cross.x, y, 0.694), p(cross.x, y + s * 0.13, 0.694), 0.059, black),
    ]),
  ];
}
function frame() {
  return t11Part('frame', [
    {
      ...box(-4.058, -1.34, 1.138, 8.116, 2.68, 0.072, red),
      faceStyles: { zMax: { color: black, material: 'locomotivePaint' } },
    },
    box(-4.058, -1.29, 0.9, 0.16, 2.58, 0.238, red),
    ...g.axles.map((x) =>
      tube(p(x, -0.83, g.radius), p(x, 0.83, g.radius), 0.082, darkRed),
    ),
    ...sides.flatMap((s) => [
      box(-3.91, s * 0.54 - 0.064, 0.525, 7.82, 0.128, 0.613, darkRed),
      ...g.axles.map((x) =>
        box(x - 0.17, s * 0.576 - 0.069, 0.43, 0.34, 0.138, 0.496, red),
      ),
      tube(p(-3.48, s * 0.57, 0.83), p(-1.52, s * 0.57, 0.56), 0.065, red),
      ...[-3.947, -3.47].map((x) =>
        box(x, s * 1.29 - 0.035, 0.348, 0.036, 0.07, 0.79, red),
      ),
      ...[0.344, 0.723].map((z) =>
        box(-3.99, s * 1.305 - 0.117, z, 0.6, 0.234, 0.038, red),
      ),
      box(3.724, s * 0.717 - 0.045, 0.064, 0.084, 0.09, 0.872, red),
    ]),
  ]);
}
function ends(end: number) {
  return [
    { ...bufferBeam(end), origin: p(end * beam) },
    ...sides.map((s) => {
      const { x, y, z } = berggeistLamp(end, s);
      return t11Part('lamp:' + end + ':' + s, [
        box(
          x - 0.08,
          y - 0.082,
          1.21,
          end > 0 ? 0.16 : 0.21,
          0.164,
          0.245,
          black,
        ),
        ...t11Lantern(x, y, z, end),
      ]);
    }),
  ];
}
function cylinder(s: number) {
  const y = s * 1.155;
  return t11Part('cylinder:' + s, [
    box(2.72, s * 0.809 - 0.23, 0.55, 0.775, 0.46, 0.588, darkRed),
    tube(p(2.725, y, 0.694), p(3.545, y, 0.694), 0.321, green),
    box(2.73, y - 0.267, 0.694, 0.81, 0.534, 0.44, green),
    ...[2.68, 3.54].map((x) =>
      tube(p(x, y, 0.694), p(x + 0.055, y, 0.694), 0.334, black),
    ),
    tube(p(3.59, y, 0.694), p(3.772, y, 0.694), 0.064, steel),
    ...[0.501, 0.892].flatMap((z) => [
      tube(p(0.934, s * 1.265, z), p(0.934, y, z), 0.036, steel),
      tube(p(0.934, y, z), p(2.706, y, z), 0.036, steel),
    ]),
    box(0.9, s * 1.265 - 0.035, 0.453, 0.068, 0.07, 0.685, red),
    tube(p(0.934, s * 1.265, 1.05), p(2.683, y, 0.892), 0.034, steel),
    tube(p(0.934, s * 1.265, 0.475), p(2.683, y, 0.501), 0.022, steel),
    ...[2.658, 3.596].map((x) =>
      tube(p(x, y, 0.694), p(x + 0.026, y, 0.694), 0.243, black),
    ),
    tube(p(3.616, y, 0.694), p(3.667, y, 0.694), 0.104, black),
  ]);
}
function tank(s: number) {
  const y = s * 1.016;
  const edge = tankOutline(0).slice(1, -1);
  return t11Part('tank:' + s, [
    ...extrude(tankOutline(0).reverse(), y - 0.288, 0.576, green),
    ...paintedBorder(s, 1.309, (d) => tankOutline(d + 0.036)),
    ...edge
      .slice(1)
      .map(([x, z], i) =>
        tube(
          p(edge[i][0], s * 1.3, edge[i][1]),
          p(x, s * 1.3, z),
          0.022,
          greenLight,
        ),
      ),
    box(-3.28, y - 0.195, 2.214, 0.82, 0.39, 0.014, 0x211c19, 'coal'),
    tube(p(-1.575, y, 2.214), p(-1.575, y, 2.236), 0.186, black),
  ]);
}
function cab() {
  return [
    t11Part('cab-roof', [
      ...t11CabRoof(-4.21, -2.085, 1.362, 3.017, 0.166),
      ...sides.flatMap(roofRails),
    ]),
    t11Part('cab-floor', [
      box(-4.025, -1.184, 1.21, 1.93, 2.368, 0.032, black),
      box(-2.5, -0.493, 1.24, 0.39, 0.986, 1.03, black),
    ]),
    ...[-4.023, -2.132].map((x, i) => endWall(x, i)),
    ...sides.map(sideWall),
  ];
}
function endWall(x: number, i: number) {
  return t11Part('cab-wall:' + i, [
    box(x - 0.035, -1.2, 1.21, 0.07, 2.4, 1.01, green),
    box(x - 0.035, -0.437, 2.22, 0.07, 0.874, 0.72, green),
    ...sides.flatMap((s) => [
      ...t11OvalWindow(x, s * 0.725, 2.58),
      box(x - 0.035, s * 1.107 - 0.094, 2.22, 0.07, 0.188, 0.72, green),
    ]),
    box(x - 0.035, -1.2, 2.94, 0.07, 2.4, 0.093, green),
    surface(
      Array.from({ length: 13 }, (_, j) => {
        const y = (j - 6) * 0.2;
        return p(x, y, 3.017 + 0.166 * (1 - (y / 1.362) ** 2));
      }),
      green,
    ),
  ]);
}
function sideWall(s: number) {
  const y = s * 1.216;
  return t11Part('cab-side:' + s, [
    box(-4.035, y - 0.034, 1.21, 0.091, 0.068, 1.81, green),
    ...entry(s),
    box(-3.109, y - 0.034, 2.214, 1.012, 0.068, 0.805, green),
    box(-3.944, y - 0.034, 2.948, 0.835, 0.068, 0.072, green),
    ...[-3.94, -3.423].map((x) =>
      tube(p(x, s * 1.296, 1.225), p(x, s * 1.296, 2.36), 0.021, greenLight),
    ),
    ...[-3.944, -3.109]
      .map((x, i) =>
        extrude(
          [
            [x, 2.954],
            [x, 2.792],
            [x + (i ? -0.051 : 0.051), 2.889],
            [x + (i ? -0.152 : 0.152), 2.954],
          ],
          y - 0.034,
          0.068,
          green,
        ),
      )
      .flat(),
    tube(p(-3.106, y, 2.214), p(-2.14, y, 2.214), 0.027, greenLight),
  ]);
}
function hatches(m: T11Motion) {
  return [
    ...sides.map((s) =>
      tiltT11Part(
        t11Part(
          'hatch:water:' + s,
          [tube(p(-0.19), p(-0.19, 0, 0.021), 0.19, green)],
          p(
            svtInlets.water.x + 0.19,
            s * svtInlets.water.y,
            svtInlets.water.z - 0.021,
          ),
        ),
        'y',
        1.45 * t11Opening(m.water),
      ),
    ),
    tiltT11Part(
      t11Part(
        'hatch:sand:0',
        [box(-0.636, -0.319, 0, 0.636, 0.638, 0.044, greenLight)],
        p(-0.052, 0, 2.842),
      ),
      'y',
      1.45 * t11Opening(m.sand),
    ),
  ];
}

function entry(s: number) {
  const at = (x: number, z: number) => p(x, 1.273 * s, z);
  return [
    ...[-3.896, -3.47].map((x) =>
      tube(at(x, 1.232), at(x, 2.192), 0.019, black),
    ),
    tube(at(-3.896, 1.236), at(-3.47, 1.236), 0.021, black),
    ...Array.from({ length: 6 }, (_, i) => {
      const link = (n: number) =>
        at(
          -3.94 + (0.517 * n) / 6,
          2.205 - 0.184 * Math.sin((n * Math.PI) / 6),
        );
      return tube(link(i), link(i + 1), 0.013, steel);
    }),
    tube(at(-3.944, 1.312), at(-3.944, 2.174), 0.021, greenLight),
    tube(at(-3.944, 2.174), at(-3.84, 2.235), 0.022, greenLight),
  ];
}

function brakes(s: number) {
  const at = (x: number, z: number) => p(x, s * 0.929, z);
  return t11Part('brake:' + s, [
    tube(at(-3.69, 0.748), at(-2.128, 0.571), 0.029, red),
    tube(at(-3.69, 0.626), at(-2.128, 0.45), 0.021, darkRed),
    tube(at(-2.095, 1.126), at(-2.128, 0.45), 0.043, red),
    box(-2.15, s * 0.838 - 0.08, 0.521, 0.088, 0.16, 0.345, black),
    tube(at(-2.998, 1.12), at(-3.146, 0.181), 0.058, red),
    tube(at(-2.998, 1.12), at(-0.74, 1.12), 0.024, black),
    tube(at(-3.146, 0.181), p(-3.146, s * 0.675, 0.181), 0.053, red),
  ]);
}

function roofRails(s: number) {
  const at = (x: number, z: number) => p(x, s * 0.49, z);
  return [
    tube(at(-3.39, 3.151), at(-3.39, 3.344), 0.015, black),
    tube(at(-3.39, 3.344), at(-2.51, 3.344), 0.015, black),
    tube(at(-2.51, 3.344), at(-2.51, 3.151), 0.015, black),
    box(-4.158, s * 1.336 - 0.017, 2.994, 2.048, 0.034, 0.045, black),
  ];
}

function tankOutline(d: number): [number, number][] {
  return [
    [-3.404 + d, 1.21 + d],
    [-3.404 + d, 2.214 - d],
    [-0.505 - d * 0.22, 2.214 - d],
    [-0.456 - d * 0.57, 2.192 - d * 0.84],
    [-0.386 - d * 0.57, 2.112 - d * 0.84],
    [-0.337 - d * 0.22, 2.09 - d],
    [3.364 - d * 0.41, 2.09 - d],
    [3.995 - d, 1.459 - d * 0.41],
    [3.995 - d, 1.21 + d],
  ];
}
