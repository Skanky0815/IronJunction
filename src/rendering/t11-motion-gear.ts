import { t11CrossheadGuide, t11CrossheadShoe } from './t11-crosshead';
import {
  t11CrankPin as pin,
  t11Crosshead,
  t11ValveLink,
} from './t11-kinematics';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';

export function t11MotionGear(rotation = 0) {
  return [-1, 1].flatMap((side) => [
    t11Part(`cylinder:${side}`, cylinder(side)),
    t11Part(`motion-bracket:${side}`, motionBracket(side)),
    t11Part(`crosshead-guide:${side}`, t11CrossheadGuide(side)),
    ...t11MovingGear(side, rotation),
    t11Part(`piston-tail:${side}`, pistonTail(side)),
  ]);
}
function cylinder(side: number) {
  const y = side * 1.12;
  return [
    tube(point(1.95, y, 0.94), point(2.87, y, 0.94), 0.34, T11.green),
    ...[1.95, 2.82].map((x) =>
      tube(point(x, y, 0.94), point(x + 0.055, y, 0.94), 0.36, T11.black),
    ),
    tube(point(2.87, y, 0.94), point(2.99, y, 0.94), 0.095, T11.black),
    box(1.96, y - 0.29, 1.18, 0.9, 0.58, T11.cylinderTopZ - 1.23, T11.green),
    box(1.94, y - 0.31, T11.cylinderTopZ - 0.05, 0.94, 0.62, 0.05, T11.black),
  ];
}
function couplingRod(side: number, rotation: number) {
  const pins = T11.axles.map((x) => pin(x, side, rotation));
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
function connectingRod(side: number, rotation: number) {
  const y = side * 1.14,
    p = pin(T11.axles[1], side, rotation),
    cross = t11Crosshead(side, rotation);
  return [
    tube(point(p.x, y, p.z), cross, 0.052, T11.gearSteel),
    ...t11CrossheadShoe(cross),
    tube(cross, point(2.4, y, 0.94), 0.048, T11.gearSteel),
  ];
}
function valveGear(side: number, rotation: number) {
  const y = side * 1.2,
    crank = pin(T11.axles[1], side, rotation);
  const v = t11ValveLink(side, rotation);
  const cross = t11Crosshead(side, rotation);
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
function pistonTail(side: number) {
  return [
    tube(
      point(2.87, side * 1.12, 0.94),
      point(3.49, side * 1.12, 0.94),
      0.07,
      T11.black,
    ),
  ];
}

function motionBracket(side: number) {
  const x = T11.valvePivotX,
    z = T11.valvePivotZ,
    y = side * 1.14;
  return [
    box(x - 0.07, y - 0.045, z, 0.14, 0.09, T11.cylinderDeckZ - z, T11.red),
    box(
      x - 0.17,
      y - 0.06,
      T11.cylinderDeckZ - 0.06,
      0.34,
      0.12,
      0.06,
      T11.red,
    ),
    tube(point(x, y - 0.075, z), point(x, side * 1.22, z), 0.075, T11.red),
  ];
}

export function t11MovingGear(side: number, rotation: number) {
  return [
    t11Part(`coupling-rod:${side}`, couplingRod(side, rotation)),
    t11Part(`connecting-rod:${side}`, connectingRod(side, rotation)),
    t11Part(`heusinger-gear:${side}`, valveGear(side, rotation)),
  ];
}
