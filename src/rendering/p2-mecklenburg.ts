import { P2, P2M } from '../shared/s1-geometry';
import { placedS1Parts, type S1Motion } from './s1-model';
import { mecklenburgPaint } from './engine-paint';
import { g81Signs } from './g81-livery';
import { G3 } from './g3-spec';
import { panelPaint } from './prussian-panel';
import type { PlacedPart } from './modular/assembly';
import type { Plaque } from './loco-plate-lettering';
import type { G3Variant } from './g3-model';

function framePaint(id: string, q: PlacedPart['shapes'][number]) {
  if (q.kind !== 'box' || q.color !== G3.black) return q;
  if (id.endsWith(':tender-frame') || id.endsWith(':tender-brakes'))
    return { ...q, color: G3.red };
  if (!id.endsWith(':frame')) return q;
  return {
    ...q,
    color: G3.red,
    ...(q.from.z >= 1.13
      ? { faceStyles: { zMax: { color: G3.black }, xMax: { color: G3.black } } }
      : {}),
  };
}

function finish(part: PlacedPart) {
  const trim =
    part.id.includes(':cab-side:') || part.id.endsWith(':tender-tank');
  const shapes = part.shapes
    .filter((q) => !trim || !panelPaint(q.color) || q.color === G3.lining)
    .map((q) =>
      !trim && q.color === G3.lining
        ? { ...q, color: G3.black }
        : mecklenburgPaint(part.id.endsWith(':rim'), framePaint(part.id, q)),
    );
  return { ...part, shapes };
}
export function p2mSigns(base: Plaque[]) {
  const signs = g81Signs(base, 'mecklenburg');
  signs[3][1] += P2.half - P2M.half;
  return signs;
}
export const placedP2MParts = (
  angle = 0,
  variant: G3Variant = 'model',
  m: S1Motion = { rotation: 0 },
  moving = false,
) => placedS1Parts(angle, variant, m, moving, 'p2m').map(finish);
export const movingP2M = (a: number, m: S1Motion, v: G3Variant) =>
  placedP2MParts(a, v, m, true).filter((p) => p.shapes.length);

export const placedP31MParts = (
  angle = 0,
  variant: G3Variant = 'model',
  m: S1Motion = { rotation: 0 },
  moving = false,
) => placedS1Parts(angle, variant, m, moving, 'p31m').map(finish);
export const movingP31M = (a: number, m: S1Motion, v: G3Variant) =>
  placedP31MParts(a, v, m, true).filter((p) => p.shapes.length);
