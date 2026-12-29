import { diiCylinder } from './dii-fittings';
import { DII as g } from '../shared/dii-geometry';
import { point as p, type Part, type Vec3 } from './modular/assembly';
import {
  part,
  beam,
  steps,
  crank,
  head,
  valveJoints,
  wheels,
  drive,
  valve,
  sides,
} from './r33-gear';
import { COUPLING_PIN_Z, COUPLING_PIVOT_INSET } from './screw-coupling-model';
import { box, tube } from './platform-primitives';
import { BAVARIAN_LOCO_PAINT as c } from './bavarian-loco-paint';
const motion = { axles: g.axles, rod: 1.9, pivot: 0.81, link: 1.13 };
const half = g.length / 2;
const cabOffset = 0.33;
function shift(q: Part, x: number) {
  return { ...q, origin: { ...q.origin, x: q.origin.x + x } };
}
function frame(s: number) {
  const y = s * 0.59;
  return part('frame:' + s, [
    box(-4.05, y - 0.06, 0.945, 8.1, 0.12, 0.415, c.shadow),
    ...g.axles.flatMap((x) => [
      box(x - 0.216, y - 0.061, 0.39, 0.432, 0.122, 0.56, c.shadow),
      tube(
        p(x - 0.46, s * 0.692, 1.16),
        p(x - 0.585, s * 0.692, 0.42),
        0.038,
        c.black,
      ),
      ...springs(x, s),
      box(x - 0.06, s * 0.805 - 0.054, 1.22, 0.12, 0.108, 0.14, c.black),
    ]),
    ...sides.flatMap((k) => [
      tube(p(k * 3.23, y, 1.08), p(k * 4, y, 0.81), 0.066, c.black),
      tube(p(k * 3.82, y, 0.99), p(k * 3.95, y, 0.15), 0.049, c.black),
      box(k * 3.95 - 0.11, y - 0.09, 0.134, 0.22, 0.18, 0.06, c.black),
    ]),
    tube(p(-2.59, s * 0.68, 0.36), p(1.16, s * 0.68, 0.36), 0.029, c.iron),
  ]);
}
export function diiChassis(phase: number) {
  return [
    part('deck', [
      box(-4.05, -1.32, 1.36, 8.1, 2.64, 0.077, c.black, 'cabMetal'),
      box(-2.67, -0.51, 0.49, 4.96, 1.02, 0.87, c.shadow),
      ...g.axles.map((x) =>
        tube(p(x, -0.86, g.radius), p(x, 0.86, g.radius), 0.083, c.black),
      ),
      tube(p(-3.09, -0.56, 0.74), p(-3.09, 0.56, 0.74), 0.23, c.black),
    ]),
    ...sides.flatMap((s) => [
      beam(s, half),
      frame(s),
      shift(part('steps:' + s, steps(s)), cabOffset),
      diiCylinder(s),
      ...g.axles.flatMap((x) => wheels(x, s, phase, g.axles[1])),
      drive(s, phase, motion),
      valve(s, phase, motion),
    ]),
  ];
}
export function diiAnchors(phase = 0) {
  const a: Record<string, Vec3> = fixedAnchors();
  for (const s of sides) {
    a['water:' + s] = g.water(s);
    a['hatch:water:' + s] = { ...g.water(s), x: g.water(s).x - 0.18 };
    a['door:hinge:' + s] = g.door(s);
    a['shunter:' + s] = g.step(s);
    a['coupling:' + s] = p(
      s * (half - COUPLING_PIVOT_INSET),
      0,
      COUPLING_PIN_Z,
    );
    a['couplingTrigger:' + s] = p(s * half, 0, COUPLING_PIN_Z);
    a['steam:' + s] = { ...g.cylinder, y: s * g.cylinder.y };
    running(a, s, phase);
  }
  return a;
}
function running(a: Record<string, Vec3>, s: number, phase: number) {
  g.axles.forEach((x, i) => {
    a['axle:' + i] = p(x, 0, g.radius);
    a['wheel:' + i + ':' + s] = p(x, s * 0.7175);
    a['pin:' + i + ':' + s] = crank(x, s, phase);
  });
  a['cross:' + s] = head(s, phase, motion);
  const { eccentric, pivot, joint, bottom, union, link } = valveJoints(
    s,
    phase,
    motion,
  );
  for (const [key, value] of Object.entries({
    eccentric,
    pivot,
    joint,
    bottom,
    union,
    ...link,
  }))
    a[key + ':' + s] = value;
  for (const k of sides) {
    const id = ':' + s + ':' + k,
      lamp = g.lamp(s, k);
    a['step' + id] = g.step(k);
    a['buffer' + id] = p(s * half, k * 0.875, 1.04);
    a['lamp' + id] = a['tail' + id] = lamp;
    a['light' + id] = { ...lamp, x: lamp.x + s * 0.114 };
  }
}

function springs(x: number, s: number) {
  return [0, 1, 2].map((i) =>
    box(
      x - 0.42 + i * 0.07,
      s * 0.805 - 0.044,
      1.24 + i * 0.04,
      0.84 - i * 0.14,
      0.088,
      0.036,
      c.iron,
    ),
  );
}

function fixedAnchors() {
  return {
    chimney: g.chimney,
    'lamp:top': g.topLamp,
    'light:top': { ...g.topLamp, x: g.topLamp.x + 0.114 },
    sand: g.sand,
    coal: g.coal,
    'coal:-1': g.coal,
    'hatch:coal': g.coalHinge,
    'hatch:coal:-1': g.coalHinge,
    'hatch:sand': p(g.sand.x - 0.2, 0, g.sand.z),
    'hinge:smokebox': g.hinge,
    'steam:valve': g.valve,
    'motion:drive-axle': p(g.axles[1], 0, g.radius),
    'crew:driver': p(-3.06, 0.88, 1.49),
    'crew:fireman': p(-3.63, -0.83, 1.49),
    'crew:driver-rest': p(-2.977, 1.294, 2.518),
  };
}
