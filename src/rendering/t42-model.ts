import { point as p, type Part, type Vec3 } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';
import { citySand, t42Inlets } from '../shared/t11-geometry';
import { halleGear, halleFrame, halleCylinder, splashGuard } from './t42-gear';

import { extrude } from './t11-tank-body';
import { bufferBeam } from './t11-frame';
import { t11Lantern } from './t11-lamps';
import { t11CabRoof } from './t11-cab-roof';
import { cabEnd, roofVent, doorFittings } from './t41-details';
import { arch, sideGlass } from './t41-model';
import { tiltT11Part } from './t11-hinge';
import { t11Opening, type T11Motion } from './t11-motion';

const g = cityLayouts.t42;
const smokeboxStart = 2.7;
const { green, greenLight, black, brass } = c;
const sides = [-1, 1],
  r = g.radius;
const drive = g.axles[0];
const water = t42Inlets.water;
export const halleLamp = (end: number, s: number) =>
  p(end > 0 ? 3.965 : -4.276, s * 0.98, 1.445);
export function halleAnchors() {
  const a: Record<string, Vec3> = {
    'smoke:chimney': p(g.chimney, 0, g.height),
    'motion:drive-axle': p(drive, 0, r),
    'water:right': water,
    'water:left': p(water.x, -water.y, water.z),
    'coal:fill': t42Inlets.coal,
    'sand:center': citySand.t42,
    'crew:driver': p(-2.52, 0.73, 1.35),
    'crew:fireman': p(-2.52, -0.73, 1.35),
    'crew:driver-rest': p(-3.06, 0.78, 1.35),
  };
  for (const s of sides) {
    a['crew:' + s] = p(-3.115, s * 1.45, 1.35);
    a['coupling:' + s] = p(s * 4.565, 0, 1.04);
    a['couplingTrigger:' + s] = p(s * 4.765, 0, 1.04);
    [...g.axles, g.leadingAxle].forEach(
      (x, i) => (a['wheel:' + i + ':' + s] = p(x, s * 0.7175, 0)),
    );
    for (const d of sides) {
      a['buffer:' + s + ':' + d] = p(s * 4.765, d * 0.875, 1.04);
      a['lamp:' + s + ':' + d] = halleLamp(s, d);
      a['light:' + s + ':' + d] = p(s > 0 ? 4.075 : -4.386, d * 0.98, 1.445);
    }
  }
  return a;
}
export function halleParts(state: T11Motion, chassis: boolean): Part[] {
  return [
    { id: 't11', origin: p(), shapes: [], anchors: halleAnchors() },
    halleFrame(),
    ...sides.flatMap(ends),
    ...sides.map(halleCylinder),
    ...sides.map(splashGuard),
    ...halleGear(state.rotation, false),
    ...(chassis ? [] : [...cab(), ...boiler(), ...hatches(state)]),
  ];
}
export function halleMoving(state: T11Motion, chassis: boolean) {
  return [
    ...halleGear(state.rotation, true),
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
        p(0.969, 0, 2.85),
      ),
      'y',
      1.45 * t11Opening(state.sand),
    ),
  ];
}
function ends(end: number) {
  return [
    { ...bufferBeam(end), origin: p(end * 4.115) },
    ...sides.map((s) => {
      const { x, y, z } = halleLamp(end, s);
      return t11Part('lamp:' + end + ':' + s, [
        ...(end < 0
          ? [box(x - 0.1, y - 0.09, 1.195, 0.27, 0.18, 0.04, black)]
          : []),
        box(x - 0.076, y - 0.07, 1.235, 0.152, 0.14, 0.095, black),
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
    ...sides.map(cabDoor),
    t11Part('cab-sill', [box(-3.725, -1.38, 1.235, 2.32, 2.76, 0.085, green)]),
    ...sides.map(tank),
    bunker(),
  ];
}
function bunker() {
  return t11Part('bunker', [
    ...extrude(
      [
        [-4.065, 1.235],
        [-3.725, 1.235],
        [-3.725, 2.425],
        [-4.292, 2.425],
      ],
      -1.38,
      2.76,
      green,
    ),
    box(-4.33, -1.394, 2.425, 0.614, 2.788, 0.045, greenLight),
    box(-4.27, -1.22, 2.47, 0.538, 2.44, 0.035, 0x211c19, 'coal'),
  ]);
}
function cabDoor(s: number) {
  const y = s * 1.34;
  return t11Part('cab-door:' + s, [
    box(-3.405, y - 0.034, 1.32, 0.58, 0.068, 1.105, green),
    box(-3.405, y - 0.053, 2.425, 0.58, 0.106, 0.045, greenLight),
    ...[1.49, 2.24].map((z) =>
      tube(
        p(-3.405, s * 1.38, z),
        p(-3.405, s * 1.38, z + 0.091),
        0.021,
        greenLight,
      ),
    ),
    tube(p(-2.9, s * 1.37, 2.305), p(-2.9, s * 1.422, 2.305), 0.025, brass),
    tube(p(-2.9, s * 1.422, 2.305), p(-3.016, s * 1.422, 2.305), 0.016, brass),
  ]);
}
function sideWall(s: number) {
  const y = s * 1.34;
  return t11Part('cab-side:' + s, [
    box(-3.725, y - 0.04, 1.32, 0.32, 0.08, 1.15, green),
    box(-2.825, y - 0.04, 1.32, 1.42, 0.08, 1.15, green),
    box(-3.725, y - 0.04, 2.47, 0.242, 0.08, 0.87, green),
    box(-2.401, y - 0.04, 2.47, 0.112, 0.08, 0.87, green),
    box(-1.852, y - 0.04, 2.47, 0.447, 0.08, 0.87, green),
    box(-2.289, y - 0.04, 2.47, 0.437, 0.08, 0.074, green),
    box(-2.289, y - 0.04, 3.194, 0.437, 0.08, 0.146, green),
    ...sideGlass(y),
    box(-3.483, y - 0.04, 3.195, 1.082, 0.08, 0.145, green),
    ...[-3.483, -2.401].flatMap((x, i) => arch(x, y, i ? -1 : 1)),
    box(-2.82, y - 0.062, 2.424, 1.41, 0.124, 0.046, greenLight),
    tube(
      p(-1.913, s * 1.375, 1.769),
      p(-1.913, s * 1.412, 1.769),
      0.052,
      greenLight,
    ),
  ]);
}
function tank(s: number) {
  const y = s * 1.035;
  return t11Part('tank:' + s, [
    box(-1.405, y - 0.345, 1.235, 1.948, 0.69, 1.19, green),
    box(-1.41, y - 0.359, 2.425, 1.963, 0.718, 0.045, greenLight),
    tube(
      p(water.x, s * water.y, 2.47),
      p(water.x, s * water.y, 2.473),
      0.15,
      black,
    ),
    ...[-1.385, 0.147, 0.495].map((x) =>
      box(x, s * 1.38 - 0.013, 1.247, 0.039, 0.026, 1.175, greenLight),
    ),
    tube(p(0.56, y, 1.24), p(0.56, y, 2.372), 0.036, black),
  ]);
}
function boiler() {
  const at = (x: number) => p(x, 0, g.boilerZ);
  return [
    t11Part('boiler', [
      tube(at(-1.42), at(smokeboxStart), 0.632, green),
      ...[-0.427, 0.197, 1.004, 2.386, smokeboxStart - 0.034].map((x) =>
        tube(at(x), at(x + 0.034), 0.645, black),
      ),
      box(-1.418, -0.572, 1.235, 1.626, 1.144, 0.736, green),
      box(0.462, -0.281, 2.503, 0.556, 0.562, 0.347, green),
      tube(p(-1.22, 0, 2.546), p(-1.22, 0, 2.739), 0.137, black),
      tube(p(-1.22, 0, 2.73), p(-1.22, 0, 3.38), 0.044, brass),
      ...sides.flatMap(pipes),
      ...sides.flatMap(fittings),
    ]),
    dome(),
    smokebox(),
    chimney(),
  ];
}
function dome() {
  const x = 1.89;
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
function smokebox() {
  const at = (x: number) => p(x, 0, g.boilerZ);
  return t11Part('smokebox', [
    tube(at(smokeboxStart), at(3.56), 0.646, black),
    box(2.774, -0.495, 1.235, 0.771, 0.99, 0.731, black),
    tube(at(3.555), at(3.636), 0.57, black),
    tube(at(3.635), at(3.686), 0.516, black),
    ...doorFittings(-0.144),
    box(3.323, -0.101, 2.573, 0.298, 0.202, 0.079, black),
    ...t11Lantern(3.49, 0, 2.79),
    ...sides.flatMap(frontFittings),
  ]);
}
function frontFittings(s: number) {
  return [
    box(2.935, s * 0.678 - 0.021, 2.105, 0.495, 0.042, 0.25, black),
    tube(p(3.181, s * 0.536, 2.309), p(3.181, s * 0.676, 2.309), 0.023, black),
    ...extrude(
      [
        [2.988, 1.235],
        [3.364, 1.235],
        [3.259, 1.971],
        [3.079, 1.971],
      ],
      s * 0.68 - 0.113,
      0.226,
      black,
    ),
    tube(p(3.17, s * 0.713, 1.935), p(3.223, s * 1.105, 1.235), 0.085, black),
    ...(s > 0 ? airPump() : []),
  ];
}
function airPump() {
  const x = 2.84,
    y = 0.838;
  const section = (bottom: number, top: number, radius: number) =>
    tube(p(x, y, bottom), p(x, y, top), radius, black);
  return [
    ...[1.719, 2.184].map((z) =>
      box(x - 0.065, 0.546, z, 0.13, 0.231, 0.055, black),
    ),
    section(1.46, 1.8, 0.119),
    section(1.8, 1.967, 0.057),
    section(1.967, 2.416, 0.128),
    ...[1.444, 1.77, 1.956, 2.36].map((z) => section(z, z + 0.048, 0.15)),
    tube(p(x, y, 2.4), p(x, y, 2.489), 0.032, black),
    tube(p(x, y, 2.489), p(2.592, 0.42, 2.438), 0.032, black),
  ];
}
function pipes(s: number) {
  const y = s * 0.605;
  return [
    tube(p(0.49, y, 2.235), p(smokeboxStart, y, 2.235), 0.021, black),
    ...[0.853, 1.922, 2.367].map((x) =>
      tube(p(x, s * 0.516, 2.235), p(x, y, 2.235), 0.024, black),
    ),
    tube(p(0.74, s * 0.278, 2.73), p(0.881, s * 0.654, 1.235), 0.021, black),
    tube(p(0.881, s * 0.654, 1.174), p(0.844, s * 0.733, 0.081), 0.021, c.red),
    tube(
      p(0.533, s * 0.788, 1.777),
      p(1.219, s * 0.643, 1.824),
      0.033,
      greenLight,
    ),
  ];
}
function fittings(s: number) {
  const y = s * 0.69;
  return [
    tube(p(0.51, y, 1.642), p(1.085, y, 1.642), 0.026, black),
    tube(p(1.085, y, 1.642), p(1.085, y, 1.24), 0.026, black),
    tube(p(1.085, y, 1.548), p(1.085, y, 1.728), 0.069, black),
    tube(p(1.085, y, 1.65), p(1.085, s * 0.481, 1.65), 0.043, black),
    tube(p(1.881, 0, 2.77), p(1.881, s * 0.546, 2.77), 0.021, black),
    tube(p(1.881, s * 0.546, 2.77), p(1.881, s * 0.607, 2.235), 0.021, black),
    tube(p(1.881, s * 0.546, 2.77), p(2.53, s * 0.546, 2.77), 0.021, black),
    tube(p(2.53, s * 0.546, 2.77), p(2.81, s * 0.592, 2.217), 0.021, black),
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
    tube(p(g.chimney, 0, 2.56), p(g.chimney, 0, 2.968), 0.19, black),
    tube(p(g.chimney, 0, 2.622), p(g.chimney, 0, 2.68), 0.268, black),
    ...Array.from({ length: 20 }, (_, i) =>
      surface(
        [
          q(i, 2.968, 0.148),
          q(i + 1, 2.968, 0.148),
          q(i + 1, g.height, 0.237),
          q(i, g.height, 0.237),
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
