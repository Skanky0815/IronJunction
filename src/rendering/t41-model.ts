import { point as p, type Part, type Vec3 } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';
import { citySand, t41Inlets } from '../shared/t11-geometry';
import { stadtbahnGear, stadtbahnFrame, stadtbahnCylinder } from './t41-gear';

import { bufferBeam } from './t11-frame';
import { t11Lantern } from './t11-lamps';
import { t11CabRoof } from './t11-cab-roof';
import { cabEnd, roofVent, frontPipe, doorFittings } from './t41-details';
import { CAB_GLASS_ALPHA } from './p8-cab-front';
import { tiltT11Part } from './t11-hinge';
import { t11Opening, type T11Motion } from './t11-motion';
import { extrude } from './t11-tank-body';

const g = cityLayouts.t41;
const { green, greenLight, black, brass } = c;
const sides = [-1, 1],
  r = g.radius;
const drive = g.axles[1];
const { water } = t41Inlets;
export const stadtbahnLamp = (end: number, s: number) =>
  p(end > 0 ? 4.1 : -4.43, s * 0.98, 1.53);
export function stadtbahnAnchors() {
  const a: Record<string, Vec3> = {
    'smoke:chimney': p(g.chimney, 0, g.height),
    'motion:drive-axle': p(drive, 0, r),
    'water:right': water,
    'water:left': p(water.x, -water.y, water.z),
    'coal:fill': t41Inlets.coal,
    'sand:center': citySand.t41,
    'crew:driver': p(-2.52, 0.73, 1.35),
    'crew:fireman': p(-2.52, -0.73, 1.35),
    'crew:driver-rest': p(-3.06, 0.78, 1.35),
  };
  for (const s of sides) {
    a['crew:' + s] = p(-3.115, s * 1.45, 1.35);
    a['coupling:' + s] = p(s * 4.72, 0, 1.04);
    a['couplingTrigger:' + s] = p(s * 4.92, 0, 1.04);
    [...g.axles, g.leadingAxle].forEach(
      (x, i) => (a['wheel:' + i + ':' + s] = p(x, s * 0.7175, 0)),
    );
    for (const d of sides) {
      a['buffer:' + s + ':' + d] = p(s * 4.92, d * 0.875, 1.04);
      a['lamp:' + s + ':' + d] = stadtbahnLamp(s, d);
      a['light:' + s + ':' + d] = p(s > 0 ? 4.21 : -4.54, d * 0.98, 1.53);
    }
  }
  return a;
}
export function stadtbahnParts(state: T11Motion, chassis: boolean): Part[] {
  return [
    { id: 't11', origin: p(), shapes: [], anchors: stadtbahnAnchors() },
    stadtbahnFrame(),
    ...sides.flatMap(ends),
    ...sides.map(stadtbahnCylinder),
    ...stadtbahnGear(state.rotation, false),
    ...(chassis ? [] : [...cab(), ...boiler(), ...hatches(state)]),
  ];
}
export function stadtbahnMoving(state: T11Motion, chassis: boolean) {
  return [
    ...stadtbahnGear(state.rotation, true),
    ...(chassis ? [] : hatches(state)),
  ];
}
function hatches(state: T11Motion) {
  return [
    ...sides.map((s) =>
      tiltT11Part(
        t11Part(
          'hatch:water:' + s,
          [tube(p(-0.156), p(-0.156, 0, 0.04), 0.156, green)],
          p(water.x + 0.156, s * water.y, water.z - 0.04),
        ),
        'y',
        1.45 * t11Opening(state.water),
      ),
    ),
    tiltT11Part(
      t11Part(
        'hatch:sand:0',
        [
          tube(p(-0.229), p(-0.229, 0, 0.045), 0.229, green),
          tube(p(-0.229, 0, 0.04), p(-0.229, 0, 0.08), 0.035, brass),
        ],
        p(0.459, 0, 2.715),
      ),
      'y',
      1.45 * t11Opening(state.sand),
    ),
  ];
}
function ends(end: number) {
  return [
    { ...bufferBeam(end), origin: p(end * 4.27) },
    ...sides.map((s) => {
      const { x, y, z } = stadtbahnLamp(end, s);
      return t11Part('lamp:' + end + ':' + s, [
        ...(end < 0
          ? [box(x - 0.1, y - 0.09, 1.28, 0.27, 0.18, 0.04, black)]
          : []),
        box(x - 0.076, y - 0.07, 1.32, 0.152, 0.14, 0.095, black),
        ...t11Lantern(x, y, z, end),
      ]);
    }),
  ];
}

function cab() {
  return [
    t11Part('cab-roof', [
      ...t11CabRoof(-3.76, -1.36, 1.456, 3.33, 0.17),
      ...roofVent(),
    ]),
    t11Part('cab-floor', [
      box(-3.68, -1.28, 1.32, 2.22, 2.56, 0.038, 0x493729),
      box(-1.92, -0.54, 1.358, 0.51, 1.08, 1.14, black),
    ]),
    ...[-3.69, -1.44].map((x, i) => t11Part('cab-wall:' + i, cabEnd(x))),
    ...sides.map(sideWall),
    ...sides.map(tank),
    t11Part('bunker', [
      box(-4.31, -1.38, 1.32, 0.585, 2.76, 1.105, green),
      box(-4.33, -1.394, 2.425, 0.612, 2.788, 0.045, black),
      box(-4.285, -1.22, 2.47, 0.527, 2.44, 0.035, 0x211c19, 'coal'),
    ]),
  ];
}
function sideWall(s: number) {
  const y = s * 1.34;
  return t11Part('cab-side:' + s, [
    box(-3.725, y - 0.04, 1.32, 0.32, 0.08, 1.15, green),
    box(-3.405, y - 0.022, 1.32, 0.58, 0.044, 1.087, green),
    box(-2.825, y - 0.04, 1.32, 1.42, 0.08, 1.15, green),
    box(-3.725, y - 0.04, 2.47, 0.147, 0.08, 0.87, green),
    box(-2.647, y - 0.04, 2.47, 0.358, 0.08, 0.87, green),
    box(-1.852, y - 0.04, 2.47, 0.447, 0.08, 0.87, green),
    box(-2.289, y - 0.04, 2.47, 0.437, 0.08, 0.074, green),
    box(-2.289, y - 0.04, 3.194, 0.437, 0.08, 0.146, green),
    ...sideGlass(y),
    box(-3.578, y - 0.04, 3.195, 0.931, 0.08, 0.145, green),
    ...[-3.578, -2.647].flatMap((x, i) => arch(x, y, i ? -1 : 1)),
    ...[-3.405, -2.825].map((x) =>
      tube(p(x, s * 1.402, 1.343), p(x, s * 1.402, 2.538), 0.023, black),
    ),
    box(-3.75, s * 1.44 - 0.022, 3.292, 2.38, 0.044, 0.052, black),
    ...[-3.4, -2.83].flatMap((x) =>
      [1.42, 2.32].map((z) =>
        box(x - 0.052, s * 1.391 - 0.04, z, 0.104, 0.08, 0.048, black),
      ),
    ),
    ...[
      [-4.18, 2.033],
      [-3.986, 1.668],
    ].map(([x, z]) => box(x, s * 1.417 - 0.06, z, 0.237, 0.12, 0.042, black)),
  ]);
}
export function arch(x: number, y: number, d: number) {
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

function airPump(s: number, y: number) {
  return [
    tube(p(2.57, y, 1.32), p(2.57, y, 2.436), 0.087, black),
    ...[1.52, 1.87, 2.29].map((z) =>
      tube(p(2.57, y, z), p(2.57, y, z + 0.064), 0.119, black),
    ),
    tube(p(2.57, y, 2.42), p(2.325, s * 0.53, 2.528), 0.034, black),
  ];
}
function tank(s: number) {
  const y = s * 1.04;
  return t11Part('tank:' + s, [
    ...extrude(
      [
        [-1.405, 1.32],
        [1.307, 1.32],
        [1.307, 1.535],
        [1.37, 1.595],
        [1.694, 1.595],
        [1.753, 1.535],
        [1.753, 1.32],
        [2.5, 1.32],
        [2.5, 2.425],
        [-1.405, 2.425],
      ],
      y - 0.34,
      0.68,
      green,
    ),
    box(-1.41, y - 0.356, 2.425, 3.93, 0.712, 0.045, greenLight),
    tube(p(1.75, s * 1.025, 2.47), p(1.75, s * 1.025, 2.473), 0.15, black),
    box(-1.418, s * 1.38 - 0.014, 1.32, 0.034, 0.028, 1.107, greenLight),
    ...[
      [-1.35, 2.071],
      [-0.985, 1.715],
    ].map(([x, z]) => box(x, s * 1.417 - 0.06, z, 0.237, 0.12, 0.042, black)),
    ...(s < 0 ? [] : airPump(s, y)),
  ]);
}
function boiler() {
  const at = (x: number) => p(x, 0, g.boilerZ);
  return [
    t11Part('boiler', [
      tube(at(-1.41), at(2.646), 0.649, green),
      ...[-0.5, 0.89, 1.88, 2.594].map((x) =>
        tube(at(x), at(x + 0.038), 0.66, black),
      ),
      tube(p(0.23, 0, 2.569), p(0.23, 0, 2.715), 0.236, green),
      tube(p(-0.96, 0, 2.57), p(-0.96, 0, 2.844), 0.144, green),
      tube(p(-0.96, 0, 2.83), p(-0.96, 0, 3.04), 0.047, brass),
      tube(p(-1.41, 0, 2.683), p(2.46, 0, 2.683), 0.023, black),
      tube(p(2.365, 0, 2.51), p(2.365, 0, 2.847), 0.149, green),
      tube(p(2.365, 0, 2.827), p(2.365, 0, 2.923), 0.04, brass),
      ...sides.flatMap(pipes),
    ]),
    t11Part('smokebox', [
      tube(at(2.641), at(3.698), 0.66, black),
      box(2.65, -0.52, 1.32, 1.04, 1.04, 0.65, black),
      tube(at(3.69), at(3.78), 0.574, black),
      tube(at(3.78), at(3.83), 0.526, black),
      ...doorFittings(),
      ...sides.flatMap(frontPipe),
    ]),
    chimney(),
  ];
}
function pipes(s: number) {
  return [
    tube(p(-1.42, s * 0.46, 2.51), p(3.54, s * 0.46, 2.51), 0.019, greenLight),
    ...[-1.27, 0.64, 2.21, 3.52].map((x) =>
      tube(p(x, s * 0.326, 2.51), p(x, s * 0.46, 2.51), 0.019, black),
    ),

    ...(s > 0
      ? [
          tube(
            p(2.582, s * 1.043, 2.092),
            p(3.314, s * 0.618, 1.903),
            0.024,
            black,
          ),
        ]
      : []),
    tube(
      p(0.23, s * 0.222, 2.654),
      p(0.43, s * 0.713, 1.31),
      0.019,
      greenLight,
    ),
    tube(p(0.43, s * 0.713, 1.258), p(1.151, s * 0.742, 0.085), 0.02, c.red),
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
    tube(p(g.chimney, 0, 2.56), p(g.chimney, 0, 2.854), 0.19, black),
    tube(p(g.chimney, 0, 2.622), p(g.chimney, 0, 2.68), 0.268, black),
    ...Array.from({ length: 20 }, (_, i) =>
      surface(
        [
          q(i, 2.854, 0.168),
          q(i + 1, 2.854, 0.168),
          q(i + 1, g.height, 0.21),
          q(i, g.height, 0.21),
        ],
        black,
      ),
    ),
    tube(
      p(g.chimney, 0, g.height - 0.039),
      p(g.chimney, 0, g.height),
      0.255,
      black,
    ),
  ]);
}

function glassCorners(y: number) {
  return [-2.289, -1.852].flatMap((x, i) =>
    [2.544, 3.194].flatMap((z, j) => {
      const dx = i ? -0.074 : 0.074,
        dz = j ? -0.074 : 0.074;
      return extrude(
        [
          [x, z],
          [x + dx, z],
          [x + dx * 0.29, z + dz * 0.29],
          [x, z + dz],
        ],
        y - 0.04,
        0.08,
        green,
      );
    }),
  );
}
export function sideGlass(y: number) {
  return [
    ...glassCorners(y),
    {
      ...surface(
        [
          p(-2.289, y, 2.544),
          p(-1.852, y, 2.544),
          p(-1.852, y, 3.194),
          p(-2.289, y, 3.194),
        ],
        c.glass,
      ),
      alpha: CAB_GLASS_ALPHA,
    },
  ];
}
