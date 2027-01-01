import { G3, G3_CAB_HALF, type G3Region } from './g3-spec';
import { panel } from './g81-tender-lining';
import { panelPaint } from './prussian-panel';
import { elFinish, elSigns } from './elsass-freight';
import { mecklenburgPaint } from './engine-paint';
import { g81Signs } from './g81-livery';
import type { PlacedPart } from './modular/assembly';
import type { Plaque } from './loco-plate-lettering';

function shapes(p: PlacedPart) {
  if (p.id === 'g3:tender-lining')
    return [-1, 1].flatMap((s) => panel(-6.4, -2.49, s * 1.327, 1.32, 2.32));
  if (!p.id.startsWith('g3:cab-side:')) return p.shapes;
  const s = Number(p.id.split(':').at(-1));
  return [
    ...p.shapes.filter((q) => !panelPaint(q.color)),
    ...panel(
      G3.cabRear + 0.105,
      G3.cabFront - 0.105,
      s * (G3_CAB_HALF + 0.025),
      G3.deckZ + 0.11,
      2.39,
    ),
  ];
}
export function g3Finish(parts: PlacedPart[], region: G3Region) {
  if (region === 'preussen') return parts;
  if (region === 'elsass') return elFinish(parts);
  return parts.map((p) => ({
    ...p,
    shapes: shapes(p).map((q) =>
      q.color === G3.lining &&
      !p.id.startsWith('g3:cab-side:') &&
      p.id !== 'g3:tender-lining'
        ? { ...q, color: G3.black }
        : mecklenburgPaint(p.id.endsWith(':rim'), q),
    ),
  }));
}
export const g3Signs = (base: Plaque[], region: G3Region) =>
  region === 'elsass' ? elSigns(base, 'G 3') : g81Signs(base, region);
