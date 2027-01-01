import { compoundSignZ } from './s101-details';
import { stripePaint } from './prussian-stripe';
import { S3, S101, tenEmblemZ } from '../shared/s3-geometry';
import { boiler } from './s3-body';
import { cylinder } from './s3-frame';
import type { Part } from './modular/assembly';
import { enginePaint, elsassPaint } from './engine-paint';
import { placedS3Parts, type placedS101Parts } from './s3-model';
import { axleSupports } from './s3-oldenburg';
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
function hotParts(parts: Part[]) {
  return parts.map((part) => {
    if (part.id === 's3:boiler')
      return { ...part, shapes: boiler('s3', 4.93).shapes };
    if (part.id.startsWith('s3:cylinder:')) {
      const s = part.id.endsWith(':-1') ? -1 : 1;
      return { ...part, shapes: cylinder(s, true, false, false).shapes };
    }
    return part;
  });
}
function regional(hot: boolean) {
  const placed: typeof placedS3Parts = (angle, variant, m, moving) =>
    placedS3Parts(
      angle,
      variant,
      m,
      moving,
      's3',
      hot ? hotParts : undefined,
    ).map((part) => ({
      ...part,
      shapes: [...part.shapes, ...fittings(part.id)]
        .filter((q) => !panelPaint(q.color))
        .map((q) => paint(part.id.includes('rim'), q)),
    }));
  const moving = (a: number, m: G3Motion, v: G3Variant) =>
    placed(a, v, m, true).filter((part) => part.shapes.length);
  const plates: Plaque[] = hot
    ? signs.map((q): Plaque =>
        q[0] === 'cab'
          ? ['cab', q[1], q[2], q[3], { text: 'S 4', height: 0.115 }]
          : q,
      )
    : signs;
  return [placed, moving, plates] as const;
}
export const s3ElDrawing = regional(false);
export const s4ElDrawing = regional(true);
export const placedS3El = s3ElDrawing[0];
export const placedS4El = s4ElDrawing[0];

function compoundParts(vonBorries: boolean): typeof placedS101Parts {
  return (angle, variant, motion, moving) =>
    placedS3Parts(
      angle,
      variant,
      motion,
      moving,
      's101',
      undefined,
      vonBorries,
    ).map((part) => ({
      ...part,
      shapes: part.shapes
        .filter((q) => !panelPaint(q.color) && !stripePaint(q.color))
        .map((q) => paint(part.id.endsWith(':rim'), q)),
    }));
}
export const placedS101El = compoundParts(false);
export const placedBorries = compoundParts(true);
const compoundSigns: Plaque[] = [
  ['front', S101.numberX, 0.905, compoundSignZ],
  ['imperial', -1.182, 1.362, 2.205],
  ['cab', -1.182, 1.362, 1.855, { text: 'S 10.1', height: 0.115 }],
  ['tender', -6.25, 1.38, tenEmblemZ, { text: 'E.L.', height: 0.18 }],
];
function drawing(placed: typeof placedS101Parts) {
  return [
    placed,
    (a: number, m: G3Motion, v: G3Variant) =>
      placed(a, v, m, true).filter((part) => part.shapes.length),
    compoundSigns,
  ] as const;
}
export const s101ElDrawing = drawing(placedS101El);
export const borriesDrawing = drawing(placedBorries);
