import type { PlacedPart } from './modular/assembly';
import { mecklenburgPaint } from './engine-paint';
import { elFinish, elSigns } from './elsass-freight';
import type { Plaque } from './loco-plate-lettering';
import { fullTenderPanel, panel } from './g81-tender-lining';

export type G81Region = 'preussen' | 'elsass' | 'mecklenburg';
export function g81Region(model: string): G81Region {
  if (model === 'Mecklenburgische G 8.1') return 'mecklenburg';
  if (model === 'Elsaß-Lothringische G 8.1') return 'elsass';
  return 'preussen';
}
function shapes(p: PlacedPart) {
  const { from, to, low, high } = fullTenderPanel;
  if (p.id === 'g81:tender-lining')
    return [-1, 1].flatMap((s) => panel(from, to, s * 1.336, low, high));
  if (p.id === 'g81:cab-lining')
    return [-1, 1].flatMap((s) => panel(-1.84, -0.29, s * 1.321, 1.42, 2.37));
  if (p.id === 'g81:boiler-lining') return [];
  return p.shapes;
}
export function g81Finish(parts: PlacedPart[], region: G81Region) {
  if (region === 'elsass') return elFinish(parts);
  if (region === 'preussen') return parts;
  return parts.map((p) => ({
    ...p,
    shapes: shapes(p).map((q) => mecklenburgPaint(p.id.endsWith(':rim'), q)),
  }));
}
export function g81Signs(base: Plaque[], region: G81Region): Plaque[] {
  if (region === 'elsass') return elSigns(base, 'G 8.1');
  if (region === 'preussen') return base;
  const [front, [, x, y, z], cab, [, tx, ty, tz]] = base;
  return [
    front,
    ['cab', x, y, z, { text: 'M.F.F.E.', height: 0.115 }],
    cab,
    ['tender', tx, ty, tz, { text: 'M.F.F.E.', height: 0.155 }],
  ];
}
