import { T161 } from '../shared/t161-geometry';
import { T11 } from './t11-spec';
import { point as p, type Vec3, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { LOCO_PAINT as c } from './loco-paint';
import { t11Wheel } from './t11-wheel';
import { t11Phase } from './t11-kinematics';

export { T161 };
export const sides = [-1, 1];
export const part = (
  id: string,
  shapes: Part['shapes'],
  anchors?: Part['anchors'],
): Part => ({
  id: 't161:' + id,
  origin: p(),
  anchors,
  shapes: shapes.map((shape) =>
    !shape.material &&
    shape.color !== c.motion &&
    Object.values(c).includes(shape.color)
      ? { ...shape, material: 'locomotivePaint' }
      : shape,
  ),
});
const steel = T11.gearSteel;
const standardValveGear = { top: 0.2, bottom: 0.74, returnFraction: 1 };
type Gear = Pick<typeof T161, 'axles' | 'radius' | 'stroke'> & {
  driveIndex?: number;
  cylinderOffset?: number;
  rodExtension?: number;
  phaseOffset?: number;
  valveGear?: typeof standardValveGear;
};
const sideRotation = (s: number, rotation: number, gear: Gear) =>
  s < 0 ? rotation + (gear.phaseOffset ?? 0) : rotation;

function wheelPair(
  gear: Gear,
  rotation: number,
  moving: boolean,
  main: boolean,
) {
  return sides.flatMap((s) =>
    t11Wheel(
      0,
      gear.radius,
      s,
      true,
      sideRotation(s, rotation, gear),
      !moving,
      main,
    ),
  );
}

const drivenIndex = (gear: Gear) => gear.driveIndex ?? 2;
function wheelsets(gear: Gear, rotation: number, moving: boolean) {
  const coupled = wheelPair(gear, rotation, moving, false);
  return gear.axles.flatMap((x, i) => {
    const wheels =
      i === drivenIndex(gear)
        ? wheelPair(gear, rotation, moving, true)
        : coupled;
    const parts: Part[] = wheels.map((w) => ({
      ...w,
      origin: p(x),
      parent: undefined,
      id: w.id.replace('t11:wheel:0:', 't161:wheel:' + x + ':'),
    }));
    if (!moving)
      parts.unshift(
        part(
          'axle:' + x,
          [
            tube(
              p(x, -0.78, gear.radius),
              p(x, 0.78, gear.radius),
              0.09,
              c.black,
            ),
          ],
          { centre: p(x, 0, gear.radius) },
        ),
      );
    return parts;
  });
}
function steamOutlet(gear: Gear, y: number) {
  return {
    ...T161.cylinder,
    x: T161.cylinder.x + (gear.cylinderOffset ?? 0),
    y,
  };
}
function cylinders(s: number, gear: Gear, guidesOnly: boolean) {
  const pivotX = gear.axles[2] + 1.65;
  const reach = 1.56 + (gear.cylinderOffset ?? gear.rodExtension ?? 0);
  const y = s * T161.cylinder.y;
  return part(
    'cylinder:' + s,
    [
      ...(guidesOnly
        ? []
        : [
            tube(p(4.01, y, 0.88), p(5.01, y, 0.88), 0.407, c.green),
            box(4.01, y - 0.35, 1, 1, 0.7, 0.54, c.green),
            ...[3.97, 5.01].flatMap((x) => [
              tube(p(x, y, 0.88), p(x + 0.05, y, 0.88), 0.41, c.black),
              tube(p(x, y, 1.32), p(x + 0.05, y, 1.32), 0.18, c.black),
            ]),
            tube(p(5.06, y, 0.88), p(5.25, y, 0.88), 0.09, c.black),
          ]),
      box(2.45, y - 0.08, 1.04, reach, 0.16, 0.07, steel),
      box(1.38, y - 0.06, 1.14, 1.15, 0.12, 0.08, c.red),
      ...[1.38, 2.44].map((x) =>
        box(x, y - 0.06, 1.22, 0.09, 0.12, 0.24, c.red),
      ),
      tube(p(pivotX, y, 1.23), p(pivotX, s * 1.32, 1.23), 0.065, steel),
    ],
    { steam: steamOutlet(gear, y) },
  );
}
export function pins(s: number, rotation: number, gear: Gear = T161) {
  const a = t11Phase(s, rotation),
    r = gear.stroke / 2;
  return gear.axles.map((x) =>
    p(x + r * Math.cos(a), s * 1.01, gear.radius + r * Math.sin(a)),
  );
}
function rods(s: number, rotation: number, gear: Gear = T161) {
  const joints = pins(s, rotation, gear),
    d = joints[drivenIndex(gear)],
    y = s * 1.14;
  const reach = 3.04 + (gear.rodExtension ?? 0) + driveOffset(gear);
  const cross = p(d.x + Math.sqrt(reach ** 2 - (0.88 - d.z) ** 2), y, 0.88);
  return [
    cranks(s, joints, gear),
    part(
      'coupling-rods:' + s,
      joints.slice(1).flatMap((j, i) => fluted(joints[i], j, 0.048, s)),
    ),
    part(
      'connecting-rod:' + s,
      [
        ...fluted({ ...d, y }, cross, 0.058, s),
        box(cross.x - 0.15, y - 0.09, 0.76, 0.3, 0.18, 0.28, steel),
        tube(
          cross,
          p(4.15 + (gear.cylinderOffset ?? gear.rodExtension ?? 0), y, 0.88),
          0.045,
          steel,
        ),
      ],
      { cross },
    ),
    valve(s, rotation, cross.x, gear),
  ];
}
function fluted(from: Vec3, to: Vec3, r: number, s: number) {
  const y = from.y + s * (r - 0.006);
  return [
    tube(from, to, r, steel),
    tube({ ...from, y }, { ...to, y }, r * 0.4, c.red),
  ];
}
const driveOffset = (gear: Gear) =>
  gear.axles[2] - gear.axles[drivenIndex(gear)];
function rocker(s: number, rotation: number, gear: Gear = T161) {
  const a = t11Phase(s, rotation),
    y = s * 1.26;
  const fraction = gear.valveGear?.returnFraction ?? 1;
  const along = ((1 - fraction) * gear.stroke) / 2,
    across = fraction * 0.17;
  const e = p(
    gear.axles[drivenIndex(gear)] + along * Math.cos(a) - across * Math.sin(a),
    y,
    gear.radius + along * Math.sin(a) + across * Math.cos(a),
  );
  const pivot = p(gear.axles[2] + 1.65, y, 1.23),
    dx = pivot.x - e.x,
    dz = pivot.z - e.z;
  const distance = Math.hypot(dx, dz),
    r = 0.56;
  const length = 1.68 + driveOffset(gear);
  const b =
    Math.atan2(dz, dx) -
    Math.acos((distance ** 2 + length ** 2 - r * r) / (2 * distance * length));
  const foot = p(e.x + length * Math.cos(b), y, e.z + length * Math.sin(b));
  const head = p(
    pivot.x + (pivot.x - foot.x) * 0.22,
    y,
    pivot.z + (pivot.z - foot.z) * 0.22,
  );
  return { e, foot, pivot, head };
}
function combination(
  head: Vec3,
  union: Vec3,
  { top, bottom } = standardValveGear,
) {
  const pose = (angle: number) => {
    const dx = Math.sin(angle),
      dz = Math.cos(angle);
    const z = 1.36 + top * dz;
    const x = head.x + Math.sqrt(1.56 ** 2 - (z - head.z) ** 2);
    const upper = p(x, head.y, z);
    const slide = p(x + top * dx, head.y, 1.36);
    const lower = p(slide.x + bottom * dx, head.y, slide.z - bottom * dz);
    return { upper, slide, lower };
  };
  let lo = -0.85,
    hi = 0.95;
  for (let i = 0; i < 24; i++) {
    const a = (lo + hi) / 2;
    const { lower } = pose(a);
    const reach = Math.sqrt(Math.max(0, 0.35 ** 2 - (lower.z - union.z) ** 2));
    if (lower.x < union.x + reach) lo = a;
    else hi = a;
  }
  return pose((lo + hi) / 2);
}
function valve(s: number, rotation: number, x: number, gear: Gear) {
  const { e, foot, pivot, head } = rocker(s, rotation, gear);
  const y = head.y,
    d = pins(s, rotation, gear)[drivenIndex(gear)];
  const union = p(x - 0.045, y, 0.655);
  const { upper, slide, lower } = combination(head, union, gear.valveGear);
  return part(
    'valve:' + s,
    [
      tube({ ...d, y }, e, 0.045, steel),
      ...fluted(e, foot, 0.039, s),
      tube(foot, head, 0.044, steel),
      tube(head, upper, 0.037, steel),
      tube(
        slide,
        p(4.13 + (gear.cylinderOffset ?? gear.rodExtension ?? 0), y, 1.36),
        0.033,
        steel,
      ),
      tube(upper, lower, 0.039, steel),
      tube(lower, union, 0.033, steel),
      tube(union, p(x, s * 1.14, 0.88), 0.044, steel),
      ...[e, foot, pivot, head, upper, slide, lower, union].map((j) =>
        tube({ ...j, y: y - 0.06 }, { ...j, y: y + 0.06 }, 0.054, steel),
      ),
    ],
    { upper, slide, lower, union, head, pivot, foot, eccentric: e },
  );
}
function airTank() {
  return part('air-tank', [
    tube(p(-2.41, 1.16, 1.2), p(-1.6, 1.16, 1.2), 0.162, c.red),
    ...[-2.41, -1.65].map((x) =>
      tube(p(x, 1.16, 1.2), p(x + 0.05, 1.16, 1.2), 0.172, c.darkRed),
    ),
    ...[-2.28, -1.8].map((x) => box(x, 1.1, 1.32, 0.06, 0.12, 0.14, c.darkRed)),
  ]);
}
export function t161Gear(
  rotation: number,
  gear: Gear = T161,
  moving = false,
  guidesOnly = false,
) {
  return [
    ...(moving ? [] : [airTank()]),
    ...wheelsets(gear, rotation, moving),
    ...sides.flatMap((s) =>
      moving
        ? rods(s, sideRotation(s, rotation, gear), gear)
        : [
            cylinders(s, gear, guidesOnly),
            ...rods(s, sideRotation(s, rotation, gear), gear),
          ],
    ),
  ];
}

function cranks(s: number, joints: ReturnType<typeof pins>, gear: Gear) {
  return part(
    'cranks:' + s,
    joints.flatMap((j, i) => [
      tube(
        p(gear.axles[i], s * 0.895, gear.radius),
        p(j.x, s * 0.895, j.z),
        0.075,
        c.red,
      ),
      tube(
        p(j.x, s * 0.85, j.z),
        p(j.x, i === drivenIndex(gear) ? s * 1.25 : s * 1.09, j.z),
        0.078,
        steel,
      ),
    ]),
    Object.fromEntries(joints.map((j, i) => ['pin:' + i, j])),
  );
}
