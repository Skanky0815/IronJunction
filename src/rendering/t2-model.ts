import { point as p, type Part, type Vec3 } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';
import { citySand, t2Inlets } from '../shared/t11-geometry';
import { twinGear } from './t1-model';

import { bufferBeam } from './t11-frame';
import { t11Lantern } from './t11-lamps';
import { t11CabRoof } from './t11-cab-roof';
import { t11OvalWindow } from './t11-oval-window';
import { panelFrame } from './prussian-panel';
import { tiltT11Part } from './t11-hinge';
import { t11Opening, type T11Motion } from './t11-motion';
import { extrude } from './t11-tank-body';

const g = cityLayouts.t2;
const { green, greenLight, red, darkRed, black, brass } = c;
const sides = [-1, 1],
  r = g.radius;
const rear = g.axles[0];
const { water } = t2Inlets;
export const magdeburgLamp = (end: number, s: number) =>
  p(end > 0 ? 3.27 : -3.55, s * 0.98, 1.42);
export function magdeburgAnchors() {
  const a: Record<string, Vec3> = {
    'smoke:chimney': p(g.chimney, 0, g.height),
    'motion:drive-axle': p(rear, 0, r),
    'water:right': water,
    'coal:fill': t2Inlets.coal,
    'sand:center': citySand.t2,
    'crew:driver': p(-2.21, 0.73, 1.22),
    'crew:fireman': p(-2.21, -0.73, 1.22),
    'crew:driver-rest': p(-2.72, 0.78, 1.22),
  };
  for (const s of sides) {
    a['crew:' + s] = p(-2.69, s * 1.34, 1.22);
    a['coupling:' + s] = p(s * 3.8445, 0, 1.04);
    a['couplingTrigger:' + s] = p(s * 4.0445, 0, 1.04);
    g.axles.forEach(
      (x, i) => (a['wheel:' + i + ':' + s] = p(x, s * 0.7175, 0)),
    );
    for (const d of sides) {
      a['buffer:' + s + ':' + d] = p(s * 4.0445, d * 0.875, 1.04);
      a['lamp:' + s + ':' + d] = magdeburgLamp(s, d);
      a['light:' + s + ':' + d] = p(s > 0 ? 3.38 : -3.66, d * 0.98, 1.42);
    }
  }
  return a;
}
export function magdeburgParts(state: T11Motion, chassis: boolean): Part[] {
  return [
    { id: 't11', origin: p(), shapes: [], anchors: magdeburgAnchors() },
    frame(),
    ...sides.map(cabBox),
    ...sides.map(frontSpring),
    ...sides.flatMap(ends),
    ...sides.map(cylinder),
    ...twinGear(state.rotation, false, g),
    ...(chassis ? [] : [...cab(), ...boiler(), ...hatches(state)]),
  ];
}
export function magdeburgMoving(state: T11Motion, chassis: boolean) {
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
        p(0.639, 0, 2.645),
      ),
      'y',
      1.45 * t11Opening(state.sand),
    ),
  ];
}
function frame() {
  return t11Part('frame', [
    {
      ...box(-3.4545, -1.27, 1.15, 6.909, 2.54, 0.055, red),
      faceStyles: { zMax: { color: black, material: 'locomotivePaint' } },
    },
    box(-3.4745, -1.29, 0.9, 0.16, 2.58, 0.28, red),
    ...g.axles.map((x) => tube(p(x, -0.84, r), p(x, 0.84, r), 0.081, darkRed)),
    ...sides.flatMap((s) => [
      box(-3.3945, s * 0.532 - 0.06, 0.43, 6.789, 0.12, 0.72, red),
      ...g.axles.flatMap((x) => [
        box(x - 0.17, s * 0.54 - 0.075, 0.32, 0.34, 0.15, 0.41, darkRed),
        box(x - 0.4, s * 0.54 - 0.09, 0.9, 0.8, 0.18, 0.1, darkRed),
      ]),
      tube(p(3.24, s * 0.72, 0.91), p(3.24, s * 0.72, 0.1), 0.033, black),
    ]),
  ]);
}
function cabBox(s: number) {
  const y = s * 1.215;
  return t11Part('cab-box:' + s, [
    box(-3.39, s * 0.911 - 0.303, 0.855, 1.055, 0.606, 0.295, red),
    box(-3.397, y - 0.03, 1.077, 1.069, 0.06, 0.053, darkRed),
    box(-3.384, y - 0.026, 0.847, 1.043, 0.052, 0.03, darkRed),
    ...[-3.315, -2.412].map((x) =>
      box(x - 0.035, y - 0.043, 1.038, 0.07, 0.086, 0.051, red),
    ),
    ...[-2.92, -2.46].map((x) =>
      tube(p(x, s * 1.17, 0.862), p(x, s * 1.338, 0.39), 0.023, red),
    ),
    ...[0.39, 0.746].map((z) =>
      box(
        -2.95,
        s * (z > 0.5 ? 1.237 : 1.338) - 0.105,
        z,
        0.52,
        0.21,
        0.038,
        black,
      ),
    ),
  ]);
}
function frontSpring(s: number) {
  const y = s * 0.89,
    x = g.axles[1];
  return t11Part('front-spring:' + s, [
    box(x - 0.071, y - 0.065, 1.205, 0.142, 0.13, 0.245, red),
    ...sides.flatMap((d) => [
      tube(p(x + d * 0.47, y, 1.205), p(x + d * 0.47, y, 1.49), 0.022, black),
      tube(p(x + d * 0.47, y, 1.456), p(x, y, 1.391), 0.033, black),
      tube(p(x + d * 0.34, y, 1.402), p(x, y, 1.346), 0.025, black),
    ]),
    box(x - 0.043, y - 0.079, 1.31, 0.086, 0.158, 0.13, darkRed),
  ]);
}
function ends(end: number) {
  return [
    { ...bufferBeam(end), origin: p(end * 3.3945) },
    ...sides.map((s) => {
      const { x, y, z } = magdeburgLamp(end, s);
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
    box(2.52, s * 0.8 - 0.21, 0.47, 0.55, 0.42, 0.68, red),
    tube(p(2.52, y, r), p(3.125, y, r), 0.262, green),
    box(2.54, y - 0.23, r, 0.54, 0.46, 0.39, green),
    ...[2.49, 3.105].map((x) =>
      tube(p(x, y, r), p(x + 0.055, y, r), 0.277, black),
    ),
    box(2.52, y - 0.21, 0.93, 0.62, 0.42, 0.077, black),
    ...[0.41, 0.63].map((z) =>
      box(1.12, y - 0.044, z, 1.42, 0.088, 0.04, c.motion),
    ),
    tube(p(1.15, y, 0.41), p(1.15, y, 1.16), 0.037, red),
    tube(p(3.15, y, r), p(3.35, y, r), 0.065, black),
  ]);
}

function cab() {
  return [
    t11Part('cab-roof', [
      ...t11CabRoof(-3.64, -1.23, 1.34, 3.31, 0.15),
      box(-2.51, -0.29, 3.43, 0.4, 0.58, 0.076, black),
      tube(p(-1.54, 0, 3.44), p(-1.54, 0, 3.68), 0.027, brass),
    ]),
    t11Part('cab-floor', [
      box(-3.37, -1.16, 1.205, 1.99, 2.32, 0.04, 0x493729),
      box(-1.9, -0.51, 1.245, 0.52, 1.02, 1.13, black),
    ]),
    ...[-3.525, -1.39].map((x, i) => t11Part('cab-wall:' + i, endWall(x, i))),
    ...sides.map(sideWall),
    ...sides.map(tank),
  ];
}
function endWall(x: number, i: number) {
  return [
    i
      ? box(x - 0.035, -1.16, 1.205, 0.07, 2.32, 1.18, green)
      : surface(
          [
            p(-3.4, -1.16, 1.205),
            p(-3.4, 1.16, 1.205),
            p(x, 1.16, 2.385),
            p(x, -1.16, 2.385),
          ],
          green,
        ),
    box(x - 0.035, -0.46, 2.385, 0.07, 0.92, 0.72, green),
    ...sides.flatMap((s) => [
      ...t11OvalWindow(x, s * 0.748, 2.745),
      box(x - 0.035, s * 1.098 - 0.062, 2.385, 0.07, 0.124, 0.72, green),
    ]),
    box(x - 0.035, -1.16, 3.105, 0.07, 2.32, 0.214, green),
    surface(
      Array.from({ length: 13 }, (_, j) => {
        const y = (j - 6) * 0.195;
        return p(x, y, 3.31 + 0.15 * (1 - (y / 1.34) ** 2));
      }),
      green,
    ),
  ];
}
function sidePanels(y: number) {
  return [
    ...extrude(
      [
        [-3.4, 1.205],
        [-3, 1.205],
        [-3, 2.26],
        [-3.56, 2.26],
      ],
      y - 0.04,
      0.08,
      green,
    ),
    box(-3, y - 0.025, 1.205, 0.62, 0.05, 1.028, green),
    box(-2.38, y - 0.04, 1.205, 1.025, 0.08, 1.055, green),
    box(-3.56, y - 0.04, 2.26, 0.45, 0.08, 1.06, green),
    box(-2.27, y - 0.04, 2.26, 0.915, 0.08, 1.06, green),
    box(-3.11, y - 0.04, 3.195, 0.84, 0.08, 0.125, green),
  ];
}
function sideWall(s: number) {
  const y = s * 1.2;
  return t11Part('cab-side:' + s, [
    ...sidePanels(y),
    ...[-3.11, -2.27].flatMap((x, i) => arch(x, y, i ? -1 : 1)),
    ...[-3, -2.38].map((x) =>
      tube(p(x, s * 1.245, 1.22), p(x, s * 1.245, 2.28), 0.018, black),
    ),
    tube(
      p(-2.24, s * 1.26, 2.727),
      p(-1.48, s * 1.26, 2.727),
      0.021,
      greenLight,
    ),
    box(-3.61, s * 1.316 - 0.02, 3.27, 2.36, 0.04, 0.05, black),
    ...panelFrame(-2.31, -1.43, s * 1.246, 1.275, 2.19),
  ]);
}
function arch(x: number, y: number, d: number) {
  const edge = (i: number): [number, number] => {
    const a = (i * Math.PI) / 12;
    return [x + d * 0.19 * (1 - Math.cos(a)), 3.005 + 0.19 * Math.sin(a)];
  };
  return Array.from({ length: 6 }, (_, i) => {
    const a = edge(i),
      b = edge(i + 1);
    return extrude(
      i === 5 ? [a, b, [a[0], 3.195]] : [a, b, [b[0], 3.195], [a[0], 3.195]],
      y - 0.04,
      0.08,
      green,
    );
  }).flat();
}

function tank(s: number) {
  const y = s * 0.937;
  return t11Part('tank:' + s, [
    box(-1.355, y - 0.303, 1.205, 1.265, 0.606, 1.055, green),
    box(-1.36, y - 0.317, 2.26, 1.29, 0.634, 0.04, black),
    s > 0
      ? tube(p(-0.35, 0.91, 2.3), p(-0.35, 0.91, 2.303), 0.15, black)
      : box(-1.28, -1.17, 2.3, 0.78, 0.49, 0.035, 0x1c1917, 'coal'),
    ...panelFrame(-1.28, -0.16, s * 1.246, 1.275, 2.19),
    tube(p(0.035, y, 1.205), p(0.035, y, 2.26), 0.072, greenLight),
    tube(p(0.035, y, 2.26), p(-0.115, y, 2.26), 0.041, greenLight),
  ]);
}
const at = (x: number) => p(x, 0, g.boilerZ);
function boiler() {
  return [
    t11Part('boiler', [
      tube(at(-1.38), at(2.42), 0.59, green),
      ...[-0.05, 0.86, 1.69, 2.38].map((x) =>
        tube(at(x), at(x + 0.034), 0.603, black),
      ),
      box(-1.36, -0.5, 1.205, 0.92, 1, 0.57, green),
      tube(p(0.41, 0, 2.38), p(0.41, 0, 2.645), 0.237, green),
      tube(p(-0.73, 0, 2.38), p(-0.73, 0, 2.665), 0.15, green),
      tube(p(-0.73, 0, 2.65), p(-0.73, 0, 3.32), 0.044, black),
      ...[2.68, 2.73, 2.78, 2.83].map((z) =>
        tube(p(-0.73, 0, z), p(-0.73, 0, z + 0.024), 0.126, brass),
      ),
      tube(p(-1.38, 0, 2.61), p(2.1, 0, 2.61), 0.024, black),
      tube(p(2.1, 0, 2.38), p(2.1, 0, 2.74), 0.19, green),
      tube(p(2.1, 0, 2.73), p(2.1, 0, 2.84), 0.035, brass),
      ...sides.flatMap(pipes),
    ]),
    smokebox(),
    chimney(),
  ];
}
function smokebox() {
  return t11Part('smokebox', [
    tube(at(2.41), at(3.21), 0.601, black),
    box(2.43, -0.5, 1.205, 0.765, 1, 0.6, black),
    tube(at(3.2), at(3.275), 0.525, black),
    tube(at(3.275), at(3.326), 0.47, black),
    tube(at(3.326), at(3.39), 0.076, brass),
    tube(at(3.39), p(3.39, 0, 1.64), 0.019, brass),
  ]);
}
function pipes(s: number) {
  const bend = (t: number) =>
    p(
      2.1 + 0.63 * t,
      s * 0.666 * Math.sin(t * 1.55),
      1.83 + 0.666 * Math.cos(t * 1.55),
    );
  return [
    ...Array.from({ length: 8 }, (_, i) =>
      tube(bend(i / 8), bend((i + 1.12) / 8), 0.079, black),
    ),
    tube(bend(1), p(2.85, s * 1.06, 1.205), 0.079, black),
    tube(p(2.85, s * 1.06, 1.15), p(2.85, s * 1.11, 0.96), 0.079, black),
    box(2.73, s * 0.71 - 0.018, 1.98, 0.4, 0.036, 0.2, black),
    tube(p(2.93, s * 0.46, 2.17), p(2.93, s * 0.71, 2.17), 0.025, black),
    tube(p(-1.35, s * 0.47, 2.25), p(2.38, s * 0.47, 2.25), 0.018, greenLight),
    ...sandPipes(s),
  ];
}
function sandPipes(s: number) {
  return sides.flatMap((d) => [
    tube(
      p(0.41, s * 0.22, 2.54),
      p(0.41 + d * 0.295, s * 0.653, 1.205),
      0.018,
      greenLight,
    ),
    tube(
      p(0.41 + d * 0.295, s * 0.653, 1.15),
      p(0.41 + d * 0.52, s * 0.742, 0.074),
      0.018,
      red,
    ),
  ]);
}
function chimney() {
  const q = (i: number, z: number, radius: number) =>
    p(
      g.chimney + radius * Math.cos((i * Math.PI) / 10),
      radius * Math.sin((i * Math.PI) / 10),
      z,
    );
  return t11Part('chimney', [
    tube(p(2.24, 0, 2.61), p(2.81, 0, 2.459), 0.023, black),
    tube(p(g.chimney, 0, 2.37), p(g.chimney, 0, 2.68), 0.149, black),
    ...Array.from({ length: 20 }, (_, i) =>
      surface(
        [
          q(i, 2.68, 0.146),
          q(i + 1, 2.68, 0.146),
          q(i + 1, g.height, 0.21),
          q(i, g.height, 0.21),
        ],
        black,
      ),
    ),
    tube(
      p(g.chimney, 0, g.height - 0.039),
      p(g.chimney, 0, g.height),
      0.22,
      black,
    ),
  ]);
}
