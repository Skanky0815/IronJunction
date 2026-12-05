import { point } from '../rendering/modular/assembly';
import type { Vec3 } from '../rendering/modular/assembly';
import { G81 } from '../rendering/g81-spec';
import {
  g81CrankPin,
  g81Crosshead,
  g81ValvePoints,
  g81ReverserPoints,
  G81_GUIDE,
} from '../rendering/g81-motion-points';
export type G81RodName = { id: string; name: string; from: Vec3; to: Vec3 };
const rod = (id: string, name: string, from: Vec3, to: Vec3): G81RodName => ({
  id,
  name,
  from,
  to,
});
export function g81RodNames(side: number, rotation = 0): G81RodName[] {
  const pins = G81.axles.map((x) => g81CrankPin(x, side, rotation)),
    cross = g81Crosshead(side, rotation);
  const v = g81ValvePoints(side, rotation),
    y = side * 1.14;
  return [
    rod('S1', 'Kuppelstangen', pins[0], pins[3]),
    rod('S2', 'Treibstange', pins[1], cross),
    rod('S3', 'Kolbenstange', cross, point(6.85, y, 0.95)),
    rod('S4', 'Gegenkurbel', pins[1], v.eccentric),
    rod('S5', 'Schwingenstange', v.eccentric, v.bottom),
    rod('S6', 'Schwinge', v.bottom, v.pivot),
    rod('S7', 'Schieberschubstange', v.joint, v.upper),
    rod('S8', 'Voreilhebel', v.upper, v.lower),
    rod('S9', 'Lenkerstange', v.union, v.lower),
    rod('S10', 'Schieberstange', v.slide, v.valve),
    ...(side > 0 ? reverserNames(rotation) : []),
    rod('K1', 'Kreuzkopf', cross, cross),
    ...fixedNames(side),
  ];
}

function fixedNames(side: number) {
  const y = side * 1.14;
  return [
    rod(
      'F1',
      'Gleitstange (fest)',
      point(G81_GUIDE.rear, y, 1.185),
      point(G81_GUIDE.front, y, 1.185),
    ),
    rod(
      'F2',
      'Gleitstangenhalter (fest)',
      point(G81_GUIDE.rear, y, G81_GUIDE.top),
      point(G81_GUIDE.rear, y, side > 0 ? 1.75 : 1.55),
    ),
    rod(
      'F3',
      'Kolbenstangenschutz (fest)',
      point(7.83, y, 0.95),
      point(8.45, y, 0.95),
    ),
  ];
}

function reverserNames(rotation: number) {
  const p = g81ReverserPoints(rotation);
  return [
    rod('S11', 'Umsteuerstange', p.cab, p.pivot),
    rod('S12', 'Aufwerfhebel', p.lever, p.lower),
  ];
}
