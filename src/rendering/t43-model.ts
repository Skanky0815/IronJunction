import { point as p, type Part, type Vec3 } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';
import { citySand, t43Inlets } from '../shared/t11-geometry';
import { sill, werraGear, werraFrame, werraCylinder } from './t43-gear';

import { bufferBeam } from './t11-frame';
import { t11Lantern } from './t11-lamps';
import { t11CabRoof } from './t11-cab-roof';
import { cabEnd, roofVent, doorFittings } from './t41-details';
import { arch } from './t41-model';
import { CAB_GLASS_ALPHA } from './p8-cab-front';
import { tiltT11Part } from './t11-hinge';
import { t11Opening, type T11Motion } from './t11-motion';
import { extrude } from './t11-tank-body';

const g = cityLayouts.t43;
const { green, greenLight, black, brass } = c;
const sides = [-1, 1],
  r = g.radius;
const drive = g.axles[0];
const { water } = t43Inlets;
export const werraLamp = (end: number, s: number) =>
  p(end > 0 ? 4.1 : -4.43, s * 0.98, end > 0 ? 1.452 : 1.55);
export function werraAnchors() {
  const a: Record<string, Vec3> = {
    'smoke:chimney': p(g.chimney, 0, g.height),
    'motion:drive-axle': p(drive, 0, r),
    'water:right': water,
    'water:left': p(water.x, -water.y, water.z),
    'coal:fill': t43Inlets.coal,
    'sand:center': citySand.t43,
    'crew:driver': p(-2.52, 0.73, 1.35),
    'crew:fireman': p(-2.52, -0.73, 1.35),
    'crew:driver-rest': p(-3.06, 0.78, 1.35),
  };
  for (const s of sides) {
    a['crew:' + s] = p(-3.115, s * 1.45, 1.35);
    a['coupling:' + s] = p(s * 4.68, 0, 1.04);
    a['couplingTrigger:' + s] = p(s * 4.88, 0, 1.04);
    [...g.axles, g.leadingAxle].forEach(
      (x, i) => (a['wheel:' + i + ':' + s] = p(x, s * 0.7175, 0)),
    );
    for (const d of sides) {
      a['buffer:' + s + ':' + d] = p(s * 4.88, d * 0.875, 1.04);
      const lamp = werraLamp(s, d);
      a['lamp:' + s + ':' + d] = lamp;
      a['light:' + s + ':' + d] = p(lamp.x + s * 0.11, lamp.y, lamp.z);
    }
  }
  return a;
}
export function werraParts(state: T11Motion, chassis: boolean): Part[] {
  return [
    { id: 't11', origin: p(), shapes: [], anchors: werraAnchors() },
    werraFrame(),
    ...sides.flatMap(ends),
    ...sides.map(werraCylinder),
    ...werraGear(state.rotation, false),
    ...(chassis ? [] : [...cab(), ...boiler(), ...hatches(state)]),
  ];
}
export function werraMoving(state: T11Motion, chassis: boolean) {
  return [
    ...werraGear(state.rotation, true),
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
        p(0.249, 0, 3.095),
      ),
      'y',
      1.45 * t11Opening(state.sand),
    ),
  ];
}
function ends(end: number) {
  const beam = bufferBeam(end);
  const shapes = beam.shapes.map((shape) =>
    end > 0 && shape.color === c.red ? { ...shape, color: black } : shape,
  );
  return [
    { ...beam, shapes, origin: p(end * 4.23) },
    ...sides.map((s) => {
      const { x, y, z } = werraLamp(end, s);
      return t11Part('lamp:' + end + ':' + s, [
        ...(end < 0
          ? [box(x - 0.1, y - 0.09, 1.3, 0.27, 0.18, 0.04, black)]
          : []),
        box(x - 0.076, y - 0.07, z - 0.21, 0.152, 0.14, 0.095, black),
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
    ...sides.map(entrance),
    ...sides.map(tank),
    bunker(),
  ];
}
function bunkerLayer() {
  const { x, z } = t43Inlets.coal;
  const top = (u: number) => z + (u - x) * 0.25;
  const layer = (
    rear: number,
    front: number,
    half: number,
    low: number | null,
    high: number,
    color: number,
  ) => {
    const base = (u: number) => (low === null ? 1.2 : top(u) + low);
    return extrude(
      [
        [rear, base(rear)],
        [front, base(front)],
        [front, top(front) + high],
        [rear, top(rear) + high],
      ],
      -half,
      2 * half,
      color,
    );
  };
  return layer;
}
function bunker() {
  const layer = bunkerLayer();
  return t11Part('bunker', [
    ...layer(-4.26, -3.725, 1.38, null, -0.076, green),
    ...layer(-4.28, -3.72, 1.394, -0.076, -0.032, black),
    ...layer(-4.24, -3.75, 1.22, -0.032, 0, 0x211c19).map((face) => ({
      ...face,
      material: 'coal' as const,
    })),
  ]);
}
function entrance(s: number) {
  const y = s * 1.34;
  return t11Part('entrance:' + s, [
    box(-3.725, y - 0.04, 1.2, 0.26, 0.08, 1.27, green),
    box(-3.465, y - 0.026, 1.205, 0.595, 0.052, 1.15, green),
    ...extrude(
      [...sill, [-1.405, 1.41], [-1.405, 2.47], [-2.87, 2.47]],
      y - 0.04,
      0.08,
      green,
    ),
    ...[-3.465, -2.87].map((x) =>
      tube(p(x, s * 1.403, 1.234), p(x, s * 1.403, 2.535), 0.02, greenLight),
    ),
    box(-3.465, y - 0.046, 2.355, 0.595, 0.092, 0.038, greenLight),
    tube(
      p(-3.018, s * 1.394, 2.297),
      p(-2.921, s * 1.394, 2.297),
      0.018,
      brass,
    ),
    box(-2.82, y - 0.047, 2.43, 1.415, 0.094, 0.04, greenLight),
  ]);
}
function sideWall(s: number) {
  const y = s * 1.34;
  return t11Part('cab-side:' + s, [
    box(-3.725, y - 0.04, 2.47, 0.195, 0.08, 0.87, green),
    box(-3.53, y - 0.04, 3.195, 0.805, 0.08, 0.145, green),
    ...[-3.53, -2.725].flatMap((x, i) => arch(x, y, i ? -1 : 1)),
    ...[-2.725, -2.253, -1.781].map((x) =>
      box(x, y - 0.04, 2.47, 0.106, 0.08, 0.87, green),
    ),
    box(-1.675, y - 0.04, 2.47, 0.27, 0.08, 0.87, green),
    ...[-2.619, -2.147].flatMap((x) => sideGlass(x, y)),
    ...[1.685, 2.054].map((z) =>
      box(-4.18, s * 1.397 - 0.05, z, 0.271, 0.1, 0.041, black),
    ),
    box(-1.94, s * 1.397 - 0.05, 1.896, 0.26, 0.1, 0.043, black),
  ]);
}
function sideGlass(x: number, y: number) {
  return [
    box(x, y - 0.04, 2.47, 0.366, 0.08, 0.074, green),
    box(x, y - 0.04, 3.194, 0.366, 0.08, 0.146, green),
    ...windowCorners(x, y),
    {
      ...surface(
        [
          p(x, y, 2.544),
          p(x + 0.366, y, 2.544),
          p(x + 0.366, y, 3.194),
          p(x, y, 3.194),
        ],
        c.glass,
      ),
      alpha: CAB_GLASS_ALPHA,
    },
  ];
}
function windowCorners(x: number, y: number) {
  return [x, x + 0.366].flatMap((u, i) =>
    [2.544, 3.194].flatMap((z, j) => {
      const dx = i ? -0.07 : 0.07,
        dz = j ? -0.07 : 0.07;
      return extrude(
        [
          [u, z],
          [u + dx, z],
          [u + dx * 0.29, z + dz * 0.29],
          [u, z + dz],
        ],
        y - 0.04,
        0.08,
        green,
      );
    }),
  );
}
const tankProfile: [number, number][] = [
  [-1.405, 1.41],
  [-0.94, 1.41],
  [-0.94, 1.576],
  [-0.915, 1.683],
  [-0.85, 1.787],
  [-0.745, 1.852],
  [-0.63, 1.875],
  [0.376, 1.875],
  [0.49, 1.852],
  [0.594, 1.787],
  [0.662, 1.683],
  [0.69, 1.576],
  [0.69, 1.41],
  [1.15, 1.41],
  [1.2, 1.492],
  [1.728, 1.492],
  [1.781, 1.41],
  [1.84, 1.41],
  [1.84, 2.425],
  [-1.405, 2.425],
];
function tank(s: number) {
  const y = s * 1.04;
  return t11Part('tank:' + s, [
    ...extrude(tankProfile, y - 0.34, 0.68, green),
    box(-1.41, y - 0.356, 2.425, 3.27, 0.712, 0.045, greenLight),
    tube(
      p(water.x, s * water.y, 2.47),
      p(water.x, s * water.y, 2.473),
      0.15,
      black,
    ),
    box(-1.405, s * 1.38 - 0.014, 1.32, 0.034, 0.028, 1.1, greenLight),
    tube(p(1.854, s * 1.22, 1.41), p(1.854, s * 1.22, 2.43), 0.021, greenLight),
  ]);
}
function boiler() {
  const at = (x: number) => p(x, 0, g.boilerZ);
  return [
    t11Part('boiler', [
      tube(at(-1.42), at(2.614), 0.654, green),
      ...[-0.91, 0.78, 1.937, 2.57].map((x) =>
        tube(at(x), at(x + 0.039), 0.667, black),
      ),
      tube(p(0.02, 0, 2.54), p(0.02, 0, 3.095), 0.231, green),
      tube(p(-1.16, 0, 2.56), p(-1.16, 0, 3.14), 0.045, brass),
      tube(p(0.78, 0, 2.55), p(0.78, 0, 2.921), 0.111, green),
      tube(p(0.78, 0, 2.88), p(0.78, 0, 3.052), 0.149, black),
      ...sides.flatMap(pipes),
    ]),
    t11Part('smokebox', [
      tube(at(2.614), at(3.52), 0.66, black),
      box(2.72, -0.52, 1.41, 0.794, 1.04, 0.56, black),
      tube(at(3.52), at(3.61), 0.574, black),
      tube(at(3.61), at(3.66), 0.526, black),
      ...doorFittings(-0.17),
      ...t11Lantern(3.453, 0, 2.777),
      box(3.384, -0.077, 2.61, 0.143, 0.154, 0.062, black),
    ]),
    dome(),
    chimney(),
  ];
}
function pipes(s: number) {
  const y = s * 0.688;
  return [
    box(2.824, y - 0.014, 2.158, 0.505, 0.028, 0.26, black),
    tube(p(3.08, s * 0.48, 2.28), p(3.08, y, 2.28), 0.041, black),
    ...extrude(
      [
        [2.976, 1.41],
        [3.35, 1.41],
        [3.203, 2.165],
        [2.935, 2.165],
      ],
      s * 0.682 - 0.136,
      0.272,
      black,
    ),
    tube(p(3.21, s * 0.92, 1.265), p(3.21, s * 0.71, 1.515), 0.068, c.red),
    ...(s > 0 ? pump() : []),
    tube(p(-1.41, s * 0.468, 2.49), p(3.45, s * 0.468, 2.49), 0.021, black),
    ...[-1.16, 0.43, 2.18, 3.31].map((x) =>
      tube(p(x, s * 0.323, 2.49), p(x, s * 0.468, 2.49), 0.02, black),
    ),
    tube(p(0.02, s * 0.22, 2.845), p(0.69, s * 0.682, 1.41), 0.022, black),
    tube(p(0.69, s * 0.682, 1.35), p(0.839, s * 0.717, 0.087), 0.022, c.red),
    tube(p(1.79, s * 0.16, 2.97), p(1.6, s * 0.61, 2.421), 0.061, green),
  ];
}
function pump() {
  const at = (z: number) => p(2.39, 0.835, z);
  return [
    tube(at(1.41), at(2.34), 0.106, black),
    ...[1.49, 1.79, 1.953, 2.262].map((z) =>
      tube(at(z), at(z + 0.058), 0.13, black),
    ),
    tube(at(2.28), p(2.39, 0.51, 2.28), 0.042, black),
    tube(at(2.34), p(2.59, 0.51, 2.36), 0.029, black),
  ];
}
function dome() {
  const x = 1.896;
  return t11Part('dome', [
    tube(p(x, 0, 2.42), p(x, 0, 3.206), 0.366, green),
    ...Array.from({ length: 7 }, (_, i) => {
      const z = 3.206 + i * 0.023;
      return tube(
        p(x, 0, z),
        p(x, 0, z + 0.023),
        0.366 * Math.sqrt(1 - (i / 7) ** 2),
        green,
      );
    }),
    tube(p(x, 0, 3.36), p(x, 0, 3.436), 0.031, brass),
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
