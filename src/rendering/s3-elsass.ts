import { enginePaint, elsassPaint } from './engine-paint';
import { placedS3Parts } from './s3-model';
import { axleSupports } from './s3-oldenburg';
import { S3 } from '../shared/s3-geometry';
import { G3 as c } from './g3-spec';
import { point as p } from './modular/assembly';
import { tube } from './platform-primitives';
import { panelPaint } from './prussian-panel';
import type { Plaque } from './loco-plate-lettering';
import type { G3Motion } from './g3-motion';
import type { G3Variant } from './g3-model';

const paint = enginePaint(...elsassPaint);
export const s3ElNumber = 'S 3 · 201';
const signs: Plaque[] = [
  ['front', 6.1, 0.746, 2.31],
  ['imperial', -1.19, 1.362, 2.09],
  ['cab', -1.19, 1.362, 1.79, { text: 'S 3', height: 0.115 }],
  ['tender', -4.89, 1.38, 1.86, { text: 'E.L.', height: 0.18 }],
];
function fittings(id: string) {
  if (id === 's3:frame')
    return [-1, 1].flatMap((s) => axleSupports(s, S3.leading));
  if (!id.startsWith('s3:cylinder:')) return [];
  const at = (x: number) => p(x, id.endsWith(':-1') ? -1.155 : 1.155, 0.99);
  return [
    tube(at(6.16), at(6.83), 0.042, c.black),
    tube(at(6.16), at(6.28), 0.078, c.black),
  ];
}
export const placedS3El: typeof placedS3Parts = (angle, variant, m, moving) =>
  placedS3Parts(angle, variant, m, moving).map((part) => ({
    ...part,
    shapes: [...part.shapes, ...fittings(part.id)]
      .filter((q) => !panelPaint(q.color))
      .map((q) => paint(part.id.includes('rim'), q)),
  }));
const moving = (a: number, m: G3Motion, v: G3Variant) =>
  placedS3El(a, v, m, true).filter((part) => part.shapes.length);
export const s3ElDrawing = [placedS3El, moving, signs] as const;
