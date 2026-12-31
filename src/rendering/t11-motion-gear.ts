import { flatRod } from './flat-rod';
import { t141Gear, shiftDrive, t14Drive, t14Gear, t14Guide } from './t14-frame';
import { t10Gear, t10Guide, t10Drive } from './t10-gear';
import { t8Cranks, t8Drive, t8Guide, t8Gear } from './t8-gear';
import { t7Cylinders, t7Motion } from './t7-motion';
import { wannseeDeckZ } from './t11-lamps';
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

import { berlinMotion, dresdenDrive, dresdenGuide } from './t51-drive';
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
export function t11MotionGear(rotation = 0, key: CityKey = 't11'): Part[] {
  if (key === 't141') return t141Gear(rotation, t11MovingGear);
  if (key === 't10' || key === 't14' || key === 't8') {
    const gear = key === 't14' ? t14Gear : key === 't8' ? t8Gear : t10Gear;
    return [-1, 1].flatMap((s) => [
      ...gear(s),
      ...t11MovingGear(s, rotation, key),
    ]);
  }
  if (key === 't7')
    return [-1, 1].flatMap((s) => [
      ...t7Cylinders(s),
      ...t7Motion(s, rotation),
    ]);
  if (key === 't6')
    return wittfeldGear(baseGear(rotation, 't11', 1.72), rotation);
  if (key === 't52')
    return wannseeGear(baseGear(rotation, 't51', wannseeDeckZ), rotation);
  if (key === 't91') return cologneGear(t11MotionGear(rotation, 't92'));
  return baseGear(rotation, key, key === 't51' ? 1.455 : T11.cylinderTopZ);
}
function baseGear(rotation: number, key: CityKey, top: number) {
  return [-1, 1].flatMap((side) => [
    ...offsetGear(key, [
      t11Part(
        `cylinder:${side}`,
        key === 't92'
          ? mainzCylinder(side)
          : cylinder(side, key === 't12', top),
      ),
      t11Part(`motion-bracket:${side}`, motionBracket(side, key)),
      t11Part(
        `crosshead-guide:${side}`,
        t11CrossheadGuide(side, guideFor(key)),
      ),

      t11Part(`piston-tail:${side}`, pistonTail(side, key)),
    ]),
    ...t11MovingGear(side, rotation, key),
  ]);
}
function cylinder(side: number, flat: boolean, top: number) {
  if (flat) return t12Cylinder(side);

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
    ...(spec === t10Drive || spec === t14Drive || spec === dresdenDrive
      ? wheelCranks(side, pins, spec)
      : []),
    ...(spec === t8Drive ? t8Cranks(side, pins) : []),
    ...pins.slice(1).map((p, i) => flatRod(pins[i], p, 0.043, T11.gearSteel)),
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
function wheelCranks(
  s: number,
  pins: ReturnType<typeof point>[],
  g: typeof T11_MOTION,
) {
  return pins.flatMap(({ x, z }, i) => [
    flatRod(
      point(g.axles[i], s * 0.92, g.radius),
      point(x, s * 0.92, z),
      0.095,
      T11.red,
    ),
    tube(point(x, s * 0.865, z), point(x, s * 1.045, z), 0.084, T11.darkRed),
    tube(
      point(x, s * 1.14, z),
      point(x, s * (i === 1 ? 1.21 : 1.17), z),
      0.059,
      T11.gearSteel,
    ),
  ]);
}
function shoeGuide(spec: typeof T11_MOTION) {
  if (spec === dresdenDrive) return dresdenGuide;
  if (spec === t14Drive) return t14Guide;
  if (spec === t10Drive) return t10Guide;
  if (spec === t8Drive) return t8Guide;
  if (spec === mainzMotion) return mainzGuide;
  if (spec === t12Motion) return t12Guide;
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
    flatRod(point(p.x, y, p.z), cross, 0.052, T11.gearSteel),
    ...t11CrossheadShoe(cross, shoeGuide(spec)),
    tube(
      cross,
      point(
        spec === t14Drive ? 3.46 : spec === t8Drive ? 2.48 : 2.4,
        y,
        spec.pistonZ,
      ),
      0.048,
      T11.gearSteel,
    ),
  ];
}
function valveEnd(spec: typeof T11_MOTION) {
  if (spec === t14Drive) return 3.46;
  return spec === t8Drive || spec === t10Drive ? 2.48 : 2.2;
}
function reachStart(spec: typeof T11_MOTION) {
  return spec === berlinMotion || spec === dresdenDrive ? -2.13 : -1.6;
}
function reachHeight(spec: typeof T11_MOTION) {
  if (spec === t14Drive) return 1.52;
  if (spec === t8Drive) return 1.4;
  return spec === berlinMotion || spec === dresdenDrive ? 1.32 : 1.68;
}
function valveGear(side: number, rotation: number, spec: typeof T11_MOTION) {
  const y = side * 1.2,
    crank = pin(spec.axles[1], side, rotation, spec);
  const v = t11ValveLink(side, rotation, spec);
  const cross = t11Crosshead(side, rotation, spec);
  const h = reachHeight(spec);
  const rods = [
    [point(crank.x, y, crank.z), v.eccentric],
    [v.eccentric, v.bottom],
    [v.joint, v.upper],
    [v.upper, v.lower],
    [v.lower, v.union],
    [point(cross.x, y, cross.z), v.union],
    [v.slide, point(valveEnd(spec), y, v.slide.z)],
    [point(reachStart(spec), y, h), point(0.12, y, h)],
    [point(0.12, y, h), v.joint],
  ];
  return [
    ...rods.map(([a, b]) => flatRod(a, b, 0.023, T11.gearSteel)),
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
    e.slice(1).map((p, i) => flatRod(e[i], p, 0.012, T11.gearSteel)),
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
    key === 't51'
      ? 1.39
      : key === 't12' || key === 't92'
        ? t12Guide.deck
        : T11.cylinderDeckZ;
  const spec =
    key === 't51'
      ? berlinMotion
      : key === 't92'
        ? mainzMotion
        : key === 't12'
          ? t12Motion
          : T11_MOTION;
  const x = spec.pivotX,
    z = spec.pivotZ,
    y = side * 1.14;
  return [
    box(x - 0.07, y - 0.045, z, 0.14, 0.09, deck - z, T11.red),
    box(x - 0.17, y - 0.06, deck - 0.06, 0.34, 0.12, 0.06, T11.red),
    tube(point(x, y - 0.075, z), point(x, side * 1.22, z), 0.075, T11.red),
  ];
}

function wittfeldGear(parts: Part[], rotation: number) {
  const spec = { ...T11_MOTION, axles: cityLayouts.t6.axles };
  return parts.map((part) => {
    if (part.id.startsWith('t11:coupling-rod:')) {
      const side = part.id.endsWith(':-1') ? -1 : 1;
      return t11Part('coupling-rod:' + side, couplingRod(side, rotation, spec));
    }
    return {
      ...part,
      origin: point(part.origin.x + 0.4, part.origin.y, part.origin.z),
    };
  });
}
function wannseeGear(parts: Part[], rotation: number) {
  const spec = { ...berlinMotion, axles: cityLayouts.t52.axles };
  const dx = spec.axles[1] - berlinMotion.axles[1];
  return parts.map((part) => {
    if (part.id.startsWith('t11:coupling-rod:')) {
      const side = part.id.endsWith(':-1') ? -1 : 1;
      return offsetGear('t51', [
        t11Part('coupling-rod:' + side, couplingRod(side, rotation, spec)),
      ])[0];
    }
    return {
      ...part,
      origin: point(part.origin.x + dx, part.origin.y, part.origin.z),
    };
  });
}
function cologneGear(parts: Part[]) {
  const dx = cityLayouts.t91.axles[1] - cityLayouts.t92.axles[1];
  return parts.map((part) => ({
    ...part,
    origin: point(part.origin.x + dx, part.origin.y, part.origin.z),
  }));
}
export function t11MovingGear(
  side: number,
  rotation: number,
  key: CityKey = 't11',
): Part[] {
  if (key === 't141')
    return t11MovingGear(side, rotation, 't14').map(shiftDrive);
  if (key === 't7') return t7Motion(side, rotation);
  if (key === 't6')
    return wittfeldGear(t11MovingGear(side, rotation, 't11'), rotation);
  if (key === 't52')
    return wannseeGear(t11MovingGear(side, rotation, 't51'), rotation);
  if (key === 't91') return cologneGear(t11MovingGear(side, rotation, 't92'));
  const spec = driveSpec(key);
  return offsetGear(key, [
    t11Part(`coupling-rod:${side}`, couplingRod(side, rotation, spec)),
    t11Part(`connecting-rod:${side}`, connectingRod(side, rotation, spec)),
    t11Part(`heusinger-gear:${side}`, valveGear(side, rotation, spec)),
  ]);
}

function offsetGear(key: CityKey, parts: Part[]) {
  if (key === 't12' || key === 't51') {
    const color = key === 't12' ? 0x958974 : 0x938776;
    return parts.map((part) => ({
      ...part,
      shapes: part.shapes.map((s) =>
        s.color === T11.gearSteel ? { ...s, color } : s,
      ),
    }));
  }
  if (key !== 't93') return parts;
  const dx = cityLayouts.t93.axles[1] - T11.axles[1];
  return parts.map((p) => ({ ...p, origin: point(dx) }));
}

function guideFor(key: CityKey) {
  return key === 't51'
    ? { ...T11_CROSSHEAD, deck: 1.39 }
    : key === 't92'
      ? mainzGuide
      : key === 't12'
        ? t12Guide
        : undefined;
}

function driveSpec(key: CityKey) {
  if (key === 't14') return t14Drive;
  if (key === 't10') return t10Drive;
  if (key === 't8') return t8Drive;
  if (key === 'sivt') return dresdenDrive;
  if (key === 't51') return berlinMotion;
  if (key === 't92') return mainzMotion;
  if (key === 't12') return t12Motion;
  return {
    ...T11_MOTION,
    axles: key === 't93' ? T11.axles : cityLayouts[key].axles,
    radius: cityLayouts[key].radius,
  };
}
