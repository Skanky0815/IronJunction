import { point, type Vec3 } from '../rendering/modular/assembly';
import { P8 } from '../rendering/p8-spec';
import {
  p8Pin,
  p8Crosshead,
  p8ValveLink,
  P8_CROSSHEAD,
  P8_MOTION,
} from '../rendering/p8-motion';
export type P8RodName = { id: string; name: string; from: Vec3; to: Vec3 };
const rod = (id: string, name: string, from: Vec3, to: Vec3): P8RodName => ({
  id,
  name,
  from,
  to,
});

export function p8RodNames(side: number, rotation = 0): P8RodName[] {
  const pins = P8.axles.map((x) => p8Pin(x, side, rotation)),
    cross = p8Crosshead(side, rotation);
  const v = p8ValveLink(side, rotation),
    y = side * 1.24;
  return [
    rod('S1', 'Kuppelstangen', pins[0], pins[2]),
    rod('S2', 'Treibstange', pins[1], cross),
    rod('S3', 'Kolbenstange', cross, point(P8.cylinderRear, cross.y, 1.02)),
    rod('S4', 'Gegenkurbel', pins[1], v.eccentric),
    rod('S5', 'Schwingenstange', v.eccentric, v.bottom),
    rod('S6', 'Schwinge', v.bottom, v.pivot),
    rod('S7', 'Schieberschubstange', v.joint, v.upper),
    rod('S8', 'Voreilhebel', v.upper, v.lower),
    rod('S9', 'Lenkerstange', v.union, v.lower),
    rod(
      'S10',
      'Schieberstange',
      v.slide,
      point(P8.cylinderRear + 0.1, y, v.slide.z),
    ),
    ...(side > 0 ? reverser(v.joint) : []),
    rod('K1', 'Kreuzkopf', cross, cross),
    ...fixedNames(side),
  ];
}

function fixedNames(side: number) {
  const y = side * 1.14,
    guide = P8_CROSSHEAD;
  return [
    rod(
      'F1',
      'Gleitstange (fest)',
      point(guide.rear, y, (guide.bottom + guide.top) / 2),
      point(guide.front, y, (guide.bottom + guide.top) / 2),
    ),
    rod(
      'F2',
      'Gleitstangenhalter (fest)',
      point(guide.rear, y, guide.top),
      point(guide.rear, y, guide.deck),
    ),
    rod(
      'F3',
      'Kolbenstangenschutz (fest)',
      point(P8.cylinderRear + 1.07, y, 1.02),
      point(P8.cylinderRear + 1.65, y, 1.02),
    ),
  ];
}

function reverser(joint: Vec3) {
  return [
    rod(
      'S11',
      'Umsteuerstange',
      point(P8.cabFront + 0.05, 0.93, 2.55),
      point(P8_MOTION.pivotX, 0.93, 1.88),
    ),
    rod('S12', 'Aufwerfhebel', point(P8_MOTION.pivotX, 1.24, 1.88), joint),
  ];
}
