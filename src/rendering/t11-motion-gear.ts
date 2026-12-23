import { mainzGuide, mainzMotion, mainzCylinder } from './t92-chassis';
import { lining } from './prussian-tank-lining';
import type { Part } from './modular/assembly';
import { cityLayouts, type CityKey } from './t11-layout';
import {
  T11_CROSSHEAD,
  t11CrossheadGuide,
  t11CrossheadShoe,
} from './t11-crosshead';
import {
  T11_MOTION,
  t11CrankPin as pin,
  t11Crosshead,
  t11ValveLink,
} from './t11-kinematics';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';

const t12Motion = {
  ...T11_MOTION,
  axles: cityLayouts.t12.axles,
  pivotX: -0.01,
  connectingLength: 2.33,
  combinationLength: 1.43,
  pistonZ: 0.82,
  unionZ: 0.78,
  slideZ: 1.34,
};
const t12Guide = {
  ...T11_CROSSHEAD,
  rear: 0.68,
  front: 1.86,
  bottom: 1,
  top: 1.12,
  piston: 0.7,
  deck: 1.525,
};
export function t11MotionGear(rotation = 0, key: CityKey = 't11') {
  return [-1, 1].flatMap((side) => [
    ...offsetGear(key, [
      t11Part(
        `cylinder:${side}`,
        key === 't92' ? mainzCylinder(side) : cylinder(side, key === 't12'),
      ),
      t11Part(`motion-bracket:${side}`, motionBracket(side, key)),
      t11Part(
        `crosshead-guide:${side}`,
        t11CrossheadGuide(
          side,
          key === 't92' ? mainzGuide : key === 't12' ? t12Guide : undefined,
        ),
      ),

      t11Part(`piston-tail:${side}`, pistonTail(side, key)),
    ]),
    ...t11MovingGear(side, rotation, key),
  ]);
}
function cylinder(side: number, flat: boolean) {
  if (flat) return t12Cylinder(side);
  const top = T11.cylinderTopZ;
  const y = side * 1.12;
  return [
    tube(point(1.95, y, 0.94), point(2.87, y, 0.94), 0.34, T11.green),
    ...[1.95, 2.82].map((x) =>
      tube(point(x, y, 0.94), point(x + 0.055, y, 0.94), 0.36, T11.black),
    ),
    tube(point(2.87, y, 0.94), point(2.99, y, 0.94), 0.095, T11.black),
    box(1.96, y - 0.29, 1.18, 0.9, 0.58, top - 1.23, T11.green),
    box(1.94, y - 0.31, top - 0.05, 0.94, 0.62, 0.05, T11.black),
  ];
}
function t12Cylinder(side: number) {
  const y = side * 1.12;
  const at = (x: number) => point(x, y, t12Motion.pistonZ);
  return [
    tube(at(1.78), at(2.72), 0.368, T11.green),
    ...[1.76, 2.67].map((x) => tube(at(x), at(x + 0.07), 0.383, T11.black)),
    tube(at(2.73), at(2.91), 0.11, T11.black),
    box(1.808, y - 0.33, 0.51, 0.884, 0.66, 0.97, T11.green),
    box(1.81, side * 1.457 - 0.018, 0.51, 0.88, 0.036, 0.97, T11.green),
    ...lining(1.866, 2.634, side * 1.483, 0.578, 1.411),
    box(1.76, y - 0.36, 1.48, 0.98, 0.72, 0.045, T11.black),
  ];
}
function couplingRod(side: number, rotation: number, spec: typeof T11_MOTION) {
  const pins = spec.axles.map((x) => pin(x, side, rotation, spec));
  return [
    ...pins.slice(1).map((p, i) => tube(pins[i], p, 0.043, T11.gearSteel)),
    ...pins.map((p) =>
      tube(
        point(p.x, p.y - side * 0.04, p.z),
        point(p.x, p.y + side * 0.12, p.z),
        0.086,
        T11.gearSteel,
      ),
    ),
  ];
}
function connectingRod(
  side: number,
  rotation: number,
  spec: typeof T11_MOTION,
) {
  const y = side * 1.14,
    p = pin(spec.axles[1], side, rotation, spec),
    cross = t11Crosshead(side, rotation, spec);
  return [
    tube(point(p.x, y, p.z), cross, 0.052, T11.gearSteel),
    ...t11CrossheadShoe(
      cross,
      spec === mainzMotion
        ? mainzGuide
        : spec === t12Motion
          ? t12Guide
          : undefined,
    ),
    tube(cross, point(2.4, y, spec.pistonZ), 0.048, T11.gearSteel),
  ];
}
function valveGear(side: number, rotation: number, spec: typeof T11_MOTION) {
  const y = side * 1.2,
    crank = pin(spec.axles[1], side, rotation, spec);
  const v = t11ValveLink(side, rotation, spec);
  const cross = t11Crosshead(side, rotation, spec);
  const rods = [
    [point(crank.x, y, crank.z), v.eccentric],
    [v.eccentric, v.bottom],
    [v.joint, v.upper],
    [v.upper, v.lower],
    [v.lower, v.union],
    [point(cross.x, y, cross.z), v.union],
    [v.slide, point(2.2, y, v.slide.z)],
    [point(-1.6, y, 1.68), point(0.12, y, 1.68)],
    [point(0.12, y, 1.68), v.joint],
  ];
  return [
    ...rods.map(([a, b]) => tube(a, b, 0.023, T11.gearSteel)),
    ...expansionLink(v.pivot, v.bottom),
    ...Object.values(v).map((p) =>
      tube(
        point(p.x, y - 0.03, p.z),
        point(p.x, y + 0.03, p.z),
        0.048,
        T11.gearSteel,
      ),
    ),
  ];
}
function expansionLink(
  pivot: ReturnType<typeof point>,
  bottom: ReturnType<typeof point>,
) {
  const dx = (bottom.x - pivot.x) / 0.4,
    dz = (bottom.z - pivot.z) / 0.4;
  const edges = [-1, 1].map((s) =>
    Array.from({ length: 13 }, (_, i) => {
      const t = -0.4 + i / 15,
        offset = 0.2 * t * t + s * 0.022;
      return point(
        pivot.x + dx * t - dz * offset,
        pivot.y,
        pivot.z + dz * t + dx * offset,
      );
    }),
  );
  return edges.flatMap((e) =>
    e.slice(1).map((p, i) => tube(e[i], p, 0.012, T11.gearSteel)),
  );
}
function pistonTail(side: number, key: CityKey) {
  if (key === 't92')
    return [
      tube(
        point(2.9, side * 1.12, 0.675),
        point(2.97, side * 1.12, 0.675),
        0.09,
        T11.black,
      ),
    ];
  if (key === 't12')
    return [
      tube(
        point(2.68, side * 1.12, 0.82),
        point(3.13, side * 1.12, 0.82),
        0.062,
        T11.black,
      ),
    ];
  return [
    tube(
      point(2.87, side * 1.12, 0.94),
      point(3.49, side * 1.12, 0.94),
      0.07,
      T11.black,
    ),
  ];
}

function motionBracket(side: number, key: CityKey) {
  const deck =
    key === 't12' || key === 't92' ? t12Guide.deck : T11.cylinderDeckZ;
  const spec =
    key === 't92' ? mainzMotion : key === 't12' ? t12Motion : T11_MOTION;
  const x = spec.pivotX,
    z = spec.pivotZ,
    y = side * 1.14;
  return [
    box(x - 0.07, y - 0.045, z, 0.14, 0.09, deck - z, T11.red),
    box(x - 0.17, y - 0.06, deck - 0.06, 0.34, 0.12, 0.06, T11.red),
    tube(point(x, y - 0.075, z), point(x, side * 1.22, z), 0.075, T11.red),
  ];
}

export function t11MovingGear(
  side: number,
  rotation: number,
  key: CityKey = 't11',
) {
  const spec =
    key === 't92'
      ? mainzMotion
      : key === 't12'
        ? t12Motion
        : {
            ...T11_MOTION,
            axles: key === 't93' ? T11.axles : cityLayouts[key].axles,
            radius: cityLayouts[key].radius,
          };
  return offsetGear(key, [
    t11Part(`coupling-rod:${side}`, couplingRod(side, rotation, spec)),
    t11Part(`connecting-rod:${side}`, connectingRod(side, rotation, spec)),
    t11Part(`heusinger-gear:${side}`, valveGear(side, rotation, spec)),
  ]);
}

function offsetGear(key: CityKey, parts: Part[]) {
  if (key === 't12')
    return parts.map((part) => ({
      ...part,
      shapes: part.shapes.map((s) =>
        s.color === T11.gearSteel ? { ...s, color: 0x958974 } : s,
      ),
    }));
  if (key !== 't93') return parts;
  const dx = cityLayouts.t93.axles[1] - T11.axles[1];
  return parts.map((p) => ({ ...p, origin: point(dx) }));
}
