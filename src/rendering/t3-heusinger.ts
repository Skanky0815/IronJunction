import { t3Crank, t3Radius } from '../shared/t3-regional';
import { rodChain } from './flat-rod';
import { point } from './modular/assembly';
import { tube } from './platform-primitives';
import { t11ValveLink } from './t11-kinematics';
import { t3CrankPin, t3Crosshead } from './t3-kinematics';
import { T3, t3Part } from './t3-spec';
const profile = {
  axles: T3.axles,
  radius: t3Radius('t3mh'),
  crankRadius: t3Crank('t3mh'),
  pivotX: 0.77,
  pivotZ: 1.16,
  connectingLength: 1.69 - T3.axles[1],
  pistonZ: 0.64,
  unionZ: 0.48,
  slideZ: 1.01,
  eccentricLength: 1.12,
  combinationLength: 1.14,
};
export function heusingerGear(side: number, rotation: number) {
  const v = t11ValveLink(side, rotation + 0.05, profile),
    pin = t3CrankPin(T3.axles[1], side, rotation, 't3mh'),
    cross = t3Crosshead(side, rotation, 't3mh'),
    y = side * 1.2,
    crank = { ...pin, y },
    steel = T3.gearSteel;
  return t3Part(`heusinger-gear:${side}`, [
    tube(pin, crank, 0.049, steel),
    ...rodChain(
      [
        crank,
        v.eccentric,
        v.bottom,
        v.pivot,
        v.joint,
        v.upper,
        v.lower,
        v.union,
        cross,
      ],
      steel,
      0.026,
    ),
    tube(v.slide, point(2.55, y, 1.01), 0.024, steel),
    ...Object.values(v).map((p) =>
      tube({ ...p, y: y - 0.04 }, { ...p, y: y + 0.04 }, 0.042, steel),
    ),
  ]);
}
