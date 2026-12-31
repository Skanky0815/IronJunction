import { flatRod } from './flat-rod';
import { brombergSteamPipe, brombergWhistle } from './t1-fittings';
import { point as p, type Part, type Vec3 } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';
import { citySand, t1Inlets } from '../shared/t11-geometry';
import { t11Wheel } from './t11-wheel';
import { t11Phase } from './t11-kinematics';
import { bufferBeam } from './t11-frame';
import { t11Lantern } from './t11-lamps';
import { t11CabRoof } from './t11-cab-roof';
import { t11OvalWindow } from './t11-oval-window';
import { panelFrame } from './prussian-panel';
import { tiltT11Part } from './t11-hinge';
import { t11Opening, type T11Motion } from './t11-motion';
import { extrude } from './t11-tank-body';

const g = cityLayouts.t1;
const { green, greenLight, red, darkRed, black, motion, brass } = c;
const sides = [-1, 1],
  r = g.radius;
const rear = g.axles[0];
const { water } = t1Inlets;
export const brombergLamp = (end: number, s: number) =>
  p(end > 0 ? 2.83 : -3.11, s * 0.98, 1.42);
export function brombergAnchors() {
  const a: Record<string, Vec3> = {
    'smoke:chimney': p(g.chimney, 0, g.height),
    'motion:drive-axle': p(rear, 0, r),
    'water:right': water,
    'coal:fill': t1Inlets.coal,
    'sand:center': citySand.t1,
    'crew:driver': p(-2.09, 0.73, 1.22),
    'crew:fireman': p(-2.09, -0.73, 1.22),
    'crew:driver-rest': p(-2.43, 0.78, 1.22),
  };
  for (const s of sides) {
    a['crew:' + s] = p(-2.27, s * 1.34, 1.22);
    a['coupling:' + s] = p(s * 3.39, 0, 1.04);
    a['couplingTrigger:' + s] = p(s * 3.59, 0, 1.04);
    g.axles.forEach(
      (x, i) => (a['wheel:' + i + ':' + s] = p(x, s * 0.7175, 0)),
    );
    for (const d of sides) {
      a['buffer:' + s + ':' + d] = p(s * 3.59, d * 0.875, 1.04);
      a['lamp:' + s + ':' + d] = brombergLamp(s, d);
      a['light:' + s + ':' + d] = p(s > 0 ? 2.94 : -3.22, d * 0.98, 1.42);
    }
  }
  return a;
}
export function brombergParts(state: T11Motion, chassis: boolean): Part[] {
  return [
    { id: 't11', origin: p(), shapes: [], anchors: brombergAnchors() },
    frame(),
    ...sides.flatMap(ends),
    ...sides.map(cylinder),
    ...twinGear(state.rotation, false, g),
    ...(chassis ? [] : [...cab(), ...boiler(), ...hatches(state)]),
  ];
}
export function brombergMoving(state: T11Motion, chassis: boolean) {
  return [
    ...twinGear(state.rotation, true, g),
    ...(chassis ? [] : hatches(state)),
  ];
}
function hatches(state: T11Motion) {
  return [
    tiltT11Part(
      t11Part(
        'hatch:water:1',
        [tube(p(-0.156), p(-0.156, 0, 0.04), 0.156, green)],
        p(water.x + 0.156, water.y, water.z - 0.04),
      ),
      'y',
      1.45 * t11Opening(state.water),
    ),
    tiltT11Part(
      t11Part(
        'hatch:sand:0',
        [
          tube(p(-0.229), p(-0.229, 0, 0.045), 0.229, green),
          tube(p(-0.229, 0, 0.04), p(-0.229, 0, 0.08), 0.035, brass),
        ],
        p(0.949, 0, 2.675),
      ),
      'y',
      1.45 * t11Opening(state.sand),
    ),
  ];
}
export function twinGear(
  angle: number,
  moving: boolean,
  g: typeof cityLayouts.t1,
) {
  const r = g.radius,
    rear = g.axles[0];
  return sides.flatMap((s) => [
    ...g.axles.flatMap((x) =>
      t11Wheel(x, r, s, true, angle, !moving, x === rear),
    ),
    rods(s, angle, g),
  ]);
}
function rods(s: number, angle: number, g: typeof cityLayouts.t1) {
  const [rear, front] = g.axles,
    r = g.radius,
    shift = front - 1.4;
  const a = t11Phase(s, angle),
    y = s * 1.11;
  const dx = (g.stroke / 2) * Math.cos(a),
    z = r + (g.stroke / 2) * Math.sin(a);
  const pin = p(rear + dx, y, z),
    head = p(pin.x + Math.sqrt(2.48 ** 2 - (z - r) ** 2), y, r);
  const link = p(shift + 0.38 + 0.069 * Math.sin(a), s * 1.19, 0.84);
  return t11Part('connecting-rod:' + s, [
    ...g.axles.map((x) =>
      tube(
        p(x + dx, s * 0.8, z),
        p(x + dx, s * (x === rear ? 1.18 : 1.01), z),
        0.073,
        motion,
      ),
    ),
    flatRod(p(pin.x, s * 0.946, z), p(front + dx, s * 0.946, z), 0.044, motion),
    flatRod(pin, head, 0.049, motion),
    tube(head, p(shift + 2.27, y, r), 0.035, c.steel),
    box(head.x - 0.08, y - 0.056, r - 0.068, 0.16, 0.112, 0.136, motion),
    flatRod(p(shift + 0.42, s * 1.19, 0.33), link, 0.027, motion),
    flatRod(link, p(shift + 2.31, s * 1.19, 0.83), 0.022, motion),
    flatRod(p(pin.x, s * 1.19, z), link, 0.024, motion),
  ]);
}
function frame() {
  return t11Part('frame', [
    {
      ...box(-3, -1.24, 1.15, 6, 2.48, 0.055, red),
      faceStyles: { zMax: { color: black, material: 'locomotivePaint' } },
    },
    box(-3.02, -1.29, 0.9, 0.16, 2.58, 0.28, red),
    ...g.axles.map((x) => tube(p(x, -0.84, r), p(x, 0.84, r), 0.081, darkRed)),
    ...sides.flatMap((s) => [
      box(-2.94, s * 0.532 - 0.06, 0.43, 5.88, 0.12, 0.72, red),
      ...g.axles.flatMap((x) => [
        box(x - 0.17, s * 0.54 - 0.075, 0.32, 0.34, 0.15, 0.41, darkRed),
        box(x - 0.4, s * 0.54 - 0.09, 0.9, 0.8, 0.18, 0.1, darkRed),
      ]),
      ...[-2.45, -2.09].map((x) =>
        tube(p(x, s * 1.22, 1.16), p(x, s * 1.35, 0.46), 0.023, red),
      ),
      ...[0.46, 0.8].map((z) =>
        box(-2.48, s * 1.33 - 0.104, z, 0.42, 0.208, 0.044, black),
      ),
      tube(p(2.87, s * 0.72, 0.91), p(2.87, s * 0.72, 0.1), 0.033, black),
    ]),
  ]);
}
function ends(end: number) {
  return [
    { ...bufferBeam(end), origin: p(end * 2.94) },
    ...sides.map((s) => {
      const { x, y, z } = brombergLamp(end, s);
      return t11Part('lamp:' + end + ':' + s, [
        ...(end < 0
          ? [box(x - 0.1, y - 0.09, 1.165, 0.23, 0.18, 0.04, black)]
          : []),
        box(x - 0.076, y - 0.07, 1.205, 0.152, 0.14, 0.095, black),
        ...t11Lantern(x, y, z, end),
      ]);
    }),
  ];
}
function cylinder(s: number) {
  const y = s * 1.11;
  return t11Part('cylinder:' + s, [
    box(2.16, s * 0.8 - 0.21, 0.47, 0.55, 0.42, 0.68, red),
    tube(p(2.16, y, r), p(2.74, y, r), 0.23, green),
    box(2.18, y - 0.23, r, 0.54, 0.46, 0.39, green),
    ...[2.12, 2.71].map((x) =>
      tube(p(x, y, r), p(x + 0.055, y, r), 0.245, black),
    ),
    box(2.14, y - 0.21, 0.93, 0.62, 0.42, 0.077, black),
    ...[0.41, 0.63].map((z) =>
      box(0.87, y - 0.044, z, 1.32, 0.088, 0.04, motion),
    ),
    tube(p(0.9, y, 0.41), p(0.9, y, 1.16), 0.037, red),
    tube(p(2.76, y, r), p(2.94, y, r), 0.065, black),
  ]);
}
function cab() {
  return [
    t11Part('cab-roof', [
      ...t11CabRoof(-3.07, -1.18, 1.27, 3.18, 0.16),
      tube(p(-1.48, 0, 3.27), p(-1.48, 0, 3.55), 0.024, brass),
      box(-2.5, -0.32, 3.31, 0.45, 0.64, 0.06, black),
    ]),
    t11Part('cab-floor', [
      box(-2.93, -1.14, 1.205, 1.62, 2.28, 0.035, 0x493729),
      box(-1.72, -0.52, 1.24, 0.42, 1.04, 1.14, black),
    ]),
    ...[-2.965, -1.31].map((x, i) => t11Part('cab-wall:' + i, endWall(x))),
    ...sides.map(sideWall),
    ...sides.map(tank),
  ];
}
function endWall(x: number) {
  return [
    box(x - 0.035, -1.12, 1.205, 0.07, 2.24, 1.115, green),
    box(x - 0.035, -0.44, 2.32, 0.07, 0.88, 0.72, green),
    ...sides.flatMap((s) => [
      ...t11OvalWindow(x, s * 0.728, 2.68),
      box(x - 0.035, s * 1.068 - 0.052, 2.32, 0.07, 0.104, 0.72, green),
    ]),
    box(x - 0.035, -1.12, 3.04, 0.07, 2.24, 0.152, green),
    surface(
      Array.from({ length: 13 }, (_, i) => {
        const y = (i - 6) * 0.19;
        return p(x, y, 3.18 + 0.16 * (1 - (y / 1.27) ** 2));
      }),
      green,
    ),
  ];
}
function sideWall(s: number) {
  const y = s * 1.16;
  return t11Part('cab-side:' + s, [
    box(-3, y - 0.04, 1.205, 0.53, 0.08, 0.946, green),
    box(-2.47, y - 0.026, 1.205, 0.41, 0.052, 0.895, green),
    box(-2.06, y - 0.04, 1.205, 0.785, 0.08, 0.946, green),
    box(-3, y - 0.04, 2.151, 0.305, 0.08, 1.039, green),
    box(-1.85, y - 0.04, 2.151, 0.575, 0.08, 1.039, green),
    box(-2.695, y - 0.04, 3.103, 0.845, 0.08, 0.087, green),
    ...[-2.695, -1.85].flatMap((x, i) => arch(x, y, i ? -1 : 1)),
    ...entryRim(s),
    ...[-2.48, -2.05].map((x) =>
      tube(p(x, s * 1.215, 1.213), p(x, s * 1.215, 2.17), 0.019, black),
    ),
    box(-1.85, y - 0.061, 2.72, 0.56, 0.122, 0.035, greenLight),
    box(-3.04, s * 1.26 - 0.025, 3.135, 1.85, 0.05, 0.05, black),
    ...panelFrame(-2.018, -1.365, s * 1.206, 1.29, 2.075),
  ]);
}
function entryRim(s: number) {
  const y = s * 1.207;
  return [
    tube(p(-2.505, y, 2.105), p(-2.026, y, 2.105), 0.018, greenLight),
    tube(p(-2.505, y, 3.102), p(-2.04, y, 3.102), 0.018, greenLight),
    ...[-2.695, -1.85].flatMap((x, i) => {
      const edge = (j: number) =>
        p(
          x + (i ? -1 : 1) * 0.19 * (1 - Math.cos((j * Math.PI) / 12)),
          y,
          2.913 + 0.19 * Math.sin((j * Math.PI) / 12),
        );
      return [
        tube(p(x, y, 2.152), edge(0), 0.018, greenLight),
        ...Array.from({ length: 6 }, (_, j) =>
          tube(edge(j), edge(j + 1), 0.018, greenLight),
        ),
      ];
    }),
  ];
}
function arch(x: number, y: number, d: number) {
  const edge = (i: number): [number, number] => {
    const a = (i * Math.PI) / 12;
    return [x + d * 0.19 * (1 - Math.cos(a)), 2.913 + 0.19 * Math.sin(a)];
  };
  return Array.from({ length: 6 }, (_, i) => {
    const a = edge(i),
      b = edge(i + 1);
    return extrude(
      i === 5 ? [a, b, [a[0], 3.103]] : [a, b, [b[0], 3.103], [a[0], 3.103]],
      y - 0.04,
      0.08,
      green,
    );
  }).flat();
}
function tank(s: number) {
  return t11Part('tank:' + s, [
    box(-1.275, s * 0.9 - 0.3, 1.205, 0.75, 0.6, 0.946, green),
    box(-1.3, s * 0.9 - 0.316, 2.151, 0.8, 0.632, 0.049, black),
    ...panelFrame(-1.21, -0.596, s * 1.206, 1.29, 2.075),
    s > 0
      ? tube(p(-0.92, 0.91, 2.2), p(-0.92, 0.91, 2.203), 0.145, black)
      : box(-1.22, -1.15, 2.2, 0.6, 0.5, 0.035, 0x1c1917, 'coal'),
    tube(
      p(-0.375, s * 0.89, 1.205),
      p(-0.375, s * 0.89, 2.14),
      0.078,
      greenLight,
    ),
    tube(
      p(-0.375, s * 0.89, 2.14),
      p(-0.536, s * 0.89, 2.14),
      0.044,
      greenLight,
    ),
  ]);
}
function boiler() {
  const at = (x: number) => p(x, 0, g.boilerZ);
  return [
    t11Part('boiler', [
      tube(at(-1.29), at(1.995), 0.535, green),
      ...[0.15, 0.72, 1.29, 1.97].map((x) =>
        tube(at(x), at(x + 0.032), 0.545, black),
      ),
      box(-1.3, -0.48, 1.205, 1.48, 0.96, 0.53, green),
      tube(p(0.72, 0, 2.2), p(0.72, 0, 2.675), 0.222, green),
      tube(p(-0.16, 0, 2.24), p(-0.16, 0, 2.58), 0.08, brass),
      tube(p(-0.16, 0, 2.56), p(-0.16, 0, 2.69), 0.184, green),
      tube(p(-0.16, 0, 2.69), p(-0.16, 0, 2.72), 0.125, greenLight),
      ...sides.flatMap(pipes),
    ]),
    t11Part('smokebox', [
      tube(at(1.994), at(2.647), 0.547, black),
      box(2.01, -0.463, 1.205, 0.61, 0.926, 0.54, black),
      tube(at(2.64), at(2.717), 0.46, black),
      tube(at(2.716), at(2.756), 0.398, black),
      tube(at(2.75), at(2.85), 0.062, brass),
      tube(p(2.85, 0, 1.58), at(2.85), 0.02, brass),
    ]),
    ...sides.map(brombergSteamPipe),
    brombergWhistle(),
    chimney(),
  ];
}
function pipes(s: number) {
  const y = s * 0.53;
  return [
    tube(p(-1.29, y, 1.99), p(1.81, y, 1.99), 0.02, greenLight),
    ...[-0.27, 0.33, 1.72].map((x) =>
      tube(p(x, s * 0.45, 1.99), p(x, y, 1.99), 0.024, black),
    ),
    tube(p(0.72, s * 0.208, 2.48), p(0.72, s * 0.622, 1.211), 0.02, greenLight),
    tube(p(0.72, s * 0.622, 1.154), p(0.76, s * 0.744, 0.075), 0.02, red),
  ];
}
function chimney() {
  const q = (i: number, z: number, radius: number) =>
    p(
      g.chimney + radius * Math.cos((i * Math.PI) / 10),
      radius * Math.sin((i * Math.PI) / 10),
      z,
    );
  return t11Part('chimney', [
    tube(p(g.chimney, 0, 2.286), p(g.chimney, 0, 2.48), 0.149, black),
    ...Array.from({ length: 20 }, (_, i) =>
      surface(
        [
          q(i, 2.48, 0.126),
          q(i + 1, 2.48, 0.126),
          q(i + 1, g.height, 0.192),
          q(i, g.height, 0.192),
        ],
        black,
      ),
    ),
    tube(
      p(g.chimney, 0, g.height - 0.039),
      p(g.chimney, 0, g.height),
      0.205,
      black,
    ),
  ]);
}
