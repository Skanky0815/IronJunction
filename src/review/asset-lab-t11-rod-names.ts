import { point } from '../rendering/modular/assembly';
import type { Vec3 } from '../rendering/modular/assembly';
import {
  t11CrankPin,
  t11Crosshead,
  t11ValveLink,
} from '../rendering/t11-kinematics';
import { T11 } from '../rendering/t11-spec';

export type T11RodName = { id: string; name: string; from: Vec3; to: Vec3 };
const rod = (id: string, name: string, from: Vec3, to: Vec3): T11RodName => ({
  id,
  name,
  from,
  to,
});
export function t11RodNames(side: number, rotation: number): T11RodName[] {
  const pins = T11.axles.map((x) => t11CrankPin(x, side, rotation));
  const cross = t11Crosshead(side, rotation),
    y = side * 1.2;
  const v = t11ValveLink(side, rotation);
  return [
    rod('S1', 'Kuppelstange', pins[0], pins[2]),
    rod('S2', 'Treibstange', pins[1], cross),
    rod('S3', 'Kolbenstange', cross, point(2.4, side * 1.14, 0.94)),
    rod('S4', 'Gegenkurbel', pins[1], v.eccentric),
    rod('S5', 'Schwingenstange', v.eccentric, v.bottom),
    rod('S6', 'Schwinge', v.bottom, v.pivot),
    rod('S7', 'Schieberschubstange', v.joint, v.upper),
    rod('S8', 'Voreilhebel', v.upper, v.lower),
    rod('S9', 'Lenkerstange', v.union, v.lower),
    rod('S10', 'Schieberstange', v.slide, point(2.2, y, v.slide.z)),
    rod('K1', 'Kreuzkopf', cross, cross),
    ...fixedNames(side),
  ];
}
function fixedNames(side: number) {
  const y = side * 1.14,
    z = (T11.crossheadGuideBottom + T11.crossheadGuideTop) / 2;
  return [
    rod(
      'F1',
      'Gleitstange (fest)',
      point(T11.crossheadGuideRear, y, z),
      point(T11.crossheadGuideFront, y, z),
    ),
    rod(
      'F2',
      'Gleitstangenhalter (fest)',
      point(T11.crossheadGuideRear, y, T11.crossheadGuideTop),
      point(T11.crossheadGuideRear, y, T11.cylinderDeckZ),
    ),
    rod(
      'F3',
      'Kolbenstangenschutz (fest)',
      point(2.87, side * 1.12, 0.94),
      point(3.49, side * 1.12, 0.94),
    ),
  ];
}
