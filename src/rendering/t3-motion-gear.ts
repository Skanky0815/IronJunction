import type { T3Region } from '../shared/t3-regional';
import { heusingerGear } from './t3-heusinger';
import { flatRod } from './flat-rod';
import { point } from './modular/assembly';
import { t3CrankPin, t3Crosshead, t3ValveLink } from './t3-kinematics';
import { box, tube } from './platform-primitives';
import { T3, t3Part } from './t3-spec';

export function t3MotionGear(rotation = 0, region?: T3Region) {
  return [-1, 1].flatMap((side) => [
    t3Part(`cylinder:${side}`, cylinder(side)),
    t3Part(`slide-guides:${side}`, slideGuides(side)),
    t3Part(`coupling-rod:${side}`, couplingRod(side, rotation, region)),
    t3Part(`connecting-rod:${side}`, connectingRod(side, rotation, region)),
    region === 't3mh'
      ? heusingerGear(side, rotation)
      : t3Part(`allan-gear:${side}`, allanGear(side, rotation, region)),
  ]);
}
function couplingRod(side: number, rotation: number, region?: T3Region) {
  const pins = T3.axles.map((x) => t3CrankPin(x, side, rotation, region));
  return [
    ...pins.slice(1).map((p, i) => flatRod(pins[i], p, 0.041, T3.gearSteel)),
    ...pins.flatMap((p) => [
      tube(
        point(p.x, p.y - side * (region ? 0.19 : 0.045), p.z),
        point(p.x, p.y + side * 0.075, p.z),
        0.081,
        T3.gearSteel,
      ),
      tube(
        point(p.x, p.y + side * 0.075, p.z),
        point(p.x, p.y + side * 0.09, p.z),
        0.036,
        T3.gearSteel,
      ),
    ]),
  ];
}
function cylinder(side: number) {
  const y = side * 1.09;
  return [
    tube(point(1.96, y, 0.64), point(2.91, y, 0.64), 0.325, T3.green),
    ...[1.96, 2.86].map((x) =>
      tube(point(x, y, 0.64), point(x + 0.06, y, 0.64), 0.343, T3.black),
    ),
    box(2.05, y - 0.26, 0.91, 0.73, 0.52, 0.24, T3.green),
    box(2.08, y - 0.275, 1.13, 0.67, 0.55, 0.045, T3.black),
    tube(point(2.4, y, 0.32), point(2.4, y, 0.2), 0.028, T3.brass),
  ];
}
function slideGuides(side: number) {
  const y = side * 1.09;
  return [0.48, 0.8].map((z) =>
    tube(point(1.19, y, z), point(2.12, y, z), 0.019, T3.gearSteel),
  );
}
function connectingRod(side: number, rotation: number, region?: T3Region) {
  const y = side * 1.09,
    p = t3CrankPin(T3.axles[1], side, rotation, region),
    crosshead = t3Crosshead(side, rotation, region);
  return [
    flatRod(point(p.x, y, p.z), crosshead, 0.043, T3.gearSteel),
    box(crosshead.x - 0.115, y - 0.075, 0.55, 0.23, 0.15, 0.18, T3.gearSteel),
    tube(crosshead, point(2.09, y, 0.64), 0.043, T3.gearSteel),
  ];
}
function allanGear(side: number, rotation: number, region?: T3Region) {
  const { eccentric, pivot, joint, slide, end } = t3ValveLink(
      side,
      rotation,
      region,
    ),
    y = side * 1.14;
  return [
    flatRod(eccentric, end, 0.018, T3.gearSteel),
    flatRod(pivot, end, 0.055, T3.gearSteel),
    flatRod(joint, slide, 0.018, T3.gearSteel),
    tube(slide, point(2.55, y, 1.01), 0.023, T3.gearSteel),
    ...[eccentric, pivot, joint, slide, end].map((p) =>
      tube(
        point(p.x, y - 0.04, p.z),
        point(p.x, y + 0.04, p.z),
        p === pivot || p === joint || p === end ? 0.07 : 0.047,
        T3.gearSteel,
      ),
    ),
  ];
}
