import { point } from '../rendering/modular/assembly';
import type { Vec3 } from '../rendering/modular/assembly';
import {
  t3CrankPin,
  t3Crosshead,
  t3ValveLink,
} from '../rendering/t3-kinematics';
import { T3 } from '../rendering/t3-spec';

export type T3RodName = { id: string; name: string; from: Vec3; to: Vec3 };
const rod = (id: string, name: string, from: Vec3, to: Vec3): T3RodName => ({
  id,
  name,
  from,
  to,
});
export function t3RodNames(side: number, rotation: number): T3RodName[] {
  const pins = T3.axles.map((x) => t3CrankPin(x, side, rotation)),
    crosshead = t3Crosshead(side, rotation),
    y = side * 1.09;
  return [
    rod('S1', 'Kuppelstange hinten', pins[0], pins[1]),
    rod('S2', 'Kuppelstange vorn', pins[1], pins[2]),
    rod('S3', 'Treibstange', pins[1], crosshead),
    rod('S4', 'Kolbenstange', crosshead, point(2.09, y, 0.64)),
    ...valveNames(side, rotation),
    rod(
      'F1',
      'Gleitbahn unten (fest)',
      point(1.19, y, 0.48),
      point(2.12, y, 0.48),
    ),
    rod(
      'F2',
      'Gleitbahn oben (fest)',
      point(1.19, y, 0.8),
      point(2.12, y, 0.8),
    ),
    rod('K1', 'Kreuzkopf', crosshead, crosshead),
  ];
}
function valveNames(side: number, rotation: number) {
  const { eccentric, joint, pivot, slide, end } = t3ValveLink(side, rotation);
  return [
    rod('S5', 'Exzenterstange*', eccentric, end),
    rod('S6', 'Steuerungshebel*', pivot, end),
    rod('S7', 'Schieberschubstange*', joint, slide),
    rod('S8', 'Schieberstange*', slide, point(2.55, side * 1.14, 1.01)),
  ];
}
