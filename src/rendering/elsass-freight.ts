import type { PlacedPart } from './modular/assembly';
import { elsassPaint, enginePaint } from './engine-paint';
import { panelPaint } from './prussian-panel';
import type { Plaque } from './loco-plate-lettering';
import { G3 } from './g3-spec';
const paint = enginePaint(...elsassPaint);
export function elFinish(parts: PlacedPart[]) {
  return parts.map((part) => ({
    ...part,
    shapes: part.id.endsWith('-lining')
      ? []
      : part.shapes
          .filter((q) => !panelPaint(q.color))
          .map((q) =>
            q.color === G3.lining
              ? { ...q, color: G3.black }
              : paint(part.id.endsWith(':rim'), q),
          ),
  }));
}
export function elSigns(base: Plaque[], text: string): Plaque[] {
  const [front, [, x, y, z], [, cx, cy, cz], [, tx, ty, tz]] = base;
  return [
    front,
    ['imperial', x, y, z],
    ['cab', cx, cy, cz, { text, height: 0.115 }],
    ['tender', tx, ty, tz, { text: 'E.L.', height: 0.18 }],
  ];
}

export function elSteamModel(model: string) {
  if (model === 'Elsaß-Lothringische G 3') return 'Preußische G 3';
  if (
    model === 'Elsaß-Lothringische G 8.1' ||
    model === 'Mecklenburgische G 8.1'
  )
    return 'Preußische G 8.1';
  return model;
}
