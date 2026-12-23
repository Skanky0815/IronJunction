import { altonaNumber, ptlModels } from '../shared/ptl-geometry';
import { BAVARIAN_LOCO_PAINT as bavaria } from './bavarian-loco-paint';
import { G81 } from './g81-spec';
import { LOCO_PAINT as paint } from './loco-paint';
import { addLocoPlates, type Plaque } from './loco-plate-lettering';
import type { Part } from './modular/assembly';
import { noseWidth } from './ptl-gear';
import { placedPtl } from './ptl-model';
import type { Container } from './scene';

function enamel(id: string, q: Part['shapes'][number]) {
  if (
    id.startsWith('ptl:beam:') &&
    q.kind === 'box' &&
    q.size.y === 2 * noseWidth
  )
    return paint.red;
  if (q.color === bavaria.green)
    return /^ptl:(deck|wheel|rods|beam)/.test(id) ? paint.red : paint.green;
  if (q.color === bavaria.shadow)
    return id.startsWith('ptl:frame:') ? paint.darkRed : paint.black;
  if (q.color === bavaria.lining) return G81.lining;
  if (q.color === bavaria.steel || q.color === bavaria.rim) return paint.motion;
  return q.color;
}
export function placedAltona(
  ...[angle, phase, view, service]: Parameters<typeof placedPtl>
) {
  return placedPtl(angle, phase, view, service, true).map((part) => ({
    ...part,
    shapes: part.shapes.map((q) => {
      const color = enamel(part.id, q);
      return color === q.color ? q : { ...q, color };
    }),
  }));
}
export const ptlModel = (model: string) =>
  model === ptlModels.preussen ? placedAltona : placedPtl;
export const altonaPlates: Plaque[] = [
  ['cab', -1.17, 1.34, 1.76],
  ['emblem', -0.33, 1.34, 1.76],
  ['front', 0.51, 1.34, 1.83, { text: '', serial: true, height: 0.14 }],
  ['cab', 0.51, 1.34, 1.59, { text: 'ALTONA', height: 0.09 }],
];
export function altonaSigns(
  obj: Container,
  angle: number,
  side: boolean,
  number = altonaNumber,
) {
  addLocoPlates(obj, altonaPlates, number, { angle, side });
}
