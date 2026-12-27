import { enginePaint } from './engine-paint';
import type { Plaque } from './loco-plate-lettering';
import { passengerEmblemX } from './p42-tender';
import { oldenburgParts } from './p42-oldenburg';
import { placedS3Parts, type placedP42Parts } from './s3-model';
import type { G3Motion } from './g3-motion';
import type { G3Variant } from './g3-model';

export const passengerLiveries = {
  p42m: {
    title: 'Mecklenburg · VII',
    number: 'VII · 204',
    mark: 'M.F.F.E.',
    paint: enginePaint(0x243b30, 0x375143, 0x722c27, 0x53221e, 0xd0a85a),
  },
  p42o: {
    title: 'Oldenburg · P 4.2',
    number: 'P 4.2 · 175',
    mark: 'G.O.E.',
    paint: enginePaint(0x384735, 0x4c5d46, 0x932c28, 0x70221f),
  },
};
export type PassengerKey = keyof typeof passengerLiveries;
export function passengerDrawing(key: PassengerKey) {
  const { mark, paint } = passengerLiveries[key];
  const signs: Plaque[] = [
    ['front', 5.95, 0.738, 2.35],
    ['cab', -1.19, 1.362, 2.085, { text: mark, height: 0.12 }],
    [
      'cab',
      -1.19,
      1.362,
      1.825,
      key === 'p42o' ? { text: '', serial: true, height: 0.14 } : undefined,
    ],
    ['tender', passengerEmblemX, 1.4, 1.99, { text: mark, height: 0.155 }],
  ];
  const placed: typeof placedP42Parts = (angle, variant, m, moving) =>
    placedS3Parts(
      angle,
      variant,
      m,
      moving,
      'p42',
      key === 'p42o' ? oldenburgParts : undefined,
    ).map((part) => ({
      ...part,
      shapes: part.shapes.map((shape) => paint(part.id.includes('rim'), shape)),
    }));
  const moving = (a: number, m: G3Motion, v: G3Variant) =>
    placed(a, v, m, true).filter((part) => part.shapes.length);
  return [placed, moving, signs] as const;
}
