import {
  elsassPaint,
  badenPaint,
  enginePaint,
  wuerttembergPaint,
} from './engine-paint';
import {
  engineExtension,
  g12Inset,
  saxonTenderExtension,
} from '../shared/g12-geometry';
import { regions, g12Numbers } from '../shared/g12-family';
import { lining as saxonBorder } from './itv-lining';
import { sides, g12 } from './g12-spec';
import { bareSaxonSteel } from './loco-paint';
import { G81 } from './g81-spec';
import { tube } from './platform-primitives';
import { point as p, type Part } from './modular/assembly';
import { isG12MovingPart, g12Assembly, g12LayoutOffset } from './g12-model';
import type { G3Variant } from './g3-model';
import type { G3Motion } from './g3-motion';

export { regions };
export const modelRegions = [...regions, 'elsass'] as const;
export type Region = (typeof modelRegions)[number];
function boilerBands(lining?: number) {
  return lining === undefined
    ? []
    : [1.04, 2.33, 3.57, 4.7, 5.7].map((x) =>
        tube(p(x + 0.018, 0, 3), p(x + 0.033, 0, 3), 0.995, lining),
      );
}
function scheme(
  label: string,
  number: string,
  body: number,
  light: number,
  red: number,
  dark: number,
  lining?: number,
) {
  const bands = boilerBands(lining);
  const paint = enginePaint(body, light, red, dark, lining);
  return { label, number, bands, paint };
}
export const liveries = {
  elsass: scheme(
    'E.L. 5563',
    g12Numbers.elsass,
    elsassPaint[0],
    elsassPaint[1],
    elsassPaint[2],
    elsassPaint[3],
  ),
  baden: scheme('Baden 1034', g12Numbers.baden, ...badenPaint, 0xc13e29),
  wuerttemberg: scheme(
    'Württemberg 1901',
    g12Numbers.wuerttemberg,
    ...wuerttembergPaint,
  ),
  sachsen: { label: 'Sachsen XIII H 1185', number: g12Numbers.sachsen },
};
function saxonTrim(id: string, extra: number) {
  if (id === 'g12:cab-lining')
    return sides.flatMap((s) =>
      saxonBorder(s, -2.445, 1.655, 1.643, 1.22, 1.316),
    );
  if (id === 'g12:water-tank')
    return sides.flatMap((s) =>
      saxonBorder(s, -8.51 - extra, 5.1 + extra, 1.238, 1.45, 1.322),
    );
  if (!id.startsWith('g12:cylinder-casing:')) return [];
  const s = id.endsWith(':-1') ? -1 : 1;
  return saxonBorder(s, g12.drive + 4.064, 0.892, 1.621, 0.36, 1.497).map(
    (face) => ({
      ...face,
      points: face.points.map((q) => p(q.x, q.y - s * (q.z - 1.6) * 0.23, q.z)),
    }),
  );
}
function paintPart(
  region: Region,
  id: string,
  original: Part['shapes'],
  extra: number,
) {
  if (region === 'elsass' && id === 'g12:cab-lining') return [];
  const rim = id.endsWith(':rim');
  const plain =
    region === 'baden'
      ? original
      : original.filter((shape) => shape.color !== G81.lining);
  if (region !== 'sachsen') {
    const { paint, bands } = liveries[region];
    const shapes = plain.map((shape) => paint(rim, shape));
    if (id === 'g12:boiler') shapes.push(...bands);
    return shapes;
  }
  const shapes = plain.map(bareSaxonSteel);
  return shapes.concat(saxonTrim(id, extra));
}
export function regionalModel(
  region: Region,
  extension = region === 'sachsen' ? saxonTenderExtension : 0,
) {
  const inset = g12Inset(region);
  const extra = region === 'sachsen' || region === 'elsass' ? extension : 0;
  const tail = extra - engineExtension(extra);
  const { number } = liveries[region];
  const offset = (v: G3Variant) => g12LayoutOffset(v, inset, extra);
  const shift = (x: number) =>
    x + (x > g12.joint ? -inset + extra / 2 : inset - extra / 2);
  function placed(
    angle = 0,
    variant: G3Variant = 'model',
    motion: G3Motion = { rotation: 0 },
    moving = false,
  ) {
    return g12Assembly(angle, variant, motion, moving, inset, extra, true).map(
      (w) => ({
        ...w,
        shapes: paintPart(region, w.id, w.shapes, tail),
      }),
    );
  }
  const moving = (a: number, m: G3Motion, v: G3Variant) =>
    placed(a, v, m, true).filter(isG12MovingPart);
  return { placed, moving, offset, shift, number };
}
