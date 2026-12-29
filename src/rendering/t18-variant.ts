import { t18Numbers } from '../shared/t18-geometry';
import { placedT18, t18Plates, number } from './t18-model';
import { enginePaint, wuerttembergPaint } from './engine-paint';
import { panelPaint } from './prussian-panel';
import { LOCO_PAINT } from './loco-paint';
import { box } from './platform-primitives';
import type { Plaque } from './loco-plate-lettering';
import type { Railway } from '../shared/railways';

const paint = enginePaint(...wuerttembergPaint);
const signs: Plaque[] = [
  ['front', 4.98, 0.958, 2.677, { text: '', serial: true, height: 0.132 }],
  ['cab', -3.04, 1.501, 2.46, { text: 'T 18', height: 0.123 }],
  ['cab', -3.04, 1.501, 2.15, { text: 'Württemberg', height: 0.10965 }],
  ['tender', -3.04, 1.501, 1.865],
  ['front', -6.872, 0, 2.405, 'rear'],
];
function placedWuerttemberg(...args: Parameters<typeof placedT18>) {
  return placedT18(...args).map((part) => {
    const rim = part.id.endsWith(':rim');
    const shapes = part.shapes
      .filter((q) => !panelPaint(q.color))
      .map((q) => paint(rim, q));
    if (part.id === 't18:smokebox') {
      for (const s of [-1, 1])
        shapes.push(
          box(
            4.76,
            s * 0.917 - 0.034,
            2.58,
            0.44,
            0.068,
            0.194,
            LOCO_PAINT.black,
          ),
        );
    }
    return { ...part, shapes };
  });
}
const preussen = { placed: placedT18, signs: t18Plates, number };
const wuerttemberg = {
  placed: placedWuerttemberg,
  signs,
  number: t18Numbers.wuerttemberg,
};
export function t18Variant(railway?: Railway) {
  return railway === 'wuerttemberg' ? wuerttemberg : preussen;
}
