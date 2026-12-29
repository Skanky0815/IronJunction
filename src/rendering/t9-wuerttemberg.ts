import {
  enginePaint,
  elsassPaint,
  oldenburgPaint,
  wuerttembergPaint,
} from './engine-paint';
import type { PlacedPart } from './modular/assembly';
import type { CityVariant } from './t11-layout';
import type { Plaque } from './loco-plate-lettering';
import { panelPaint } from './prussian-panel';
const paints = {
  t14el: enginePaint(...elsassPaint),
  t9w: enginePaint(...wuerttembergPaint),
  t51o: enginePaint(...oldenburgPaint),
};
export const t9Signs: Plaque[] = [
  [
    'front',
    0.55,
    1.26,
    (1.955 + 2.79) / 2,
    { text: '', serial: true, height: 0.14 },
  ],
  ['cab', -2.44, 1.3, 2.43, { text: 'T 9', height: 0.119 }],
  ['cab', -2.44, 1.3, 2.17, { text: 'Württemberg', height: 0.094 }],
  ['tender', -2.44, 1.3, 1.91],
];
export function cityFinish(parts: PlacedPart[], variant: CityVariant) {
  if (variant !== 't14el' && variant !== 't9w' && variant !== 't51o')
    return parts;
  const paint = paints[variant];
  return parts.map((part) => ({
    ...part,
    shapes: part.shapes
      .filter((q) => !panelPaint(q.color))
      .map((q) => paint(part.id.endsWith(':rim'), q)),
  }));
}
