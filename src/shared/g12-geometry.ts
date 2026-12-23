import { isG12, type G12Railway } from './g12-family';
const length = 18.495,
  joint = -2.5425;
export const g12 = {
  length,
  beam: 8.5975,
  leading: 7.7475,
  drive: 2.2475,
  axles: [-3, -1.5, 0, 1.5, 3],
  tender: [-7.6475, -6.1475, -3.7475],
  joint,
  engineCenter: (length / 2 + joint) / 2,
  tenderCenter: (joint - length / 2) / 2,
  water: { x: -8.065, y: 0, z: 2.83 },
  coal: { x: -5.34, y: 0, z: 3.62 },
  valve: { x: 0.34, y: 0, z: 4.335 },
  cylinder: { x: 7.1695, y: 1.14, z: 0.18 },
  whistle: { x: -0.4, y: 0.4, z: 4.28 },
  sand: [1.84, 5.18],
  chimney: 6.74,
  radius: 0.7,
  stroke: 0.66,
  phaseOffset: Math.PI / 6,
  valveGear: { top: 0.1, bottom: 0.68, returnFraction: 0.76 },
};

export const saxonTenderExtension = 0.3;
export const g12Length = (r: G12Railway) =>
  r === 'baden'
    ? 18.475
    : g12.length + (r === 'sachsen' ? saxonTenderExtension : 0);
export const g12Inset = (r: G12Railway) =>
  Math.max(0, (g12.length - g12Length(r)) / 2);
export const g12Extension = (v: { model: string; length: number }) =>
  isG12(v.model) ? v.length - g12.length : 0;
export const g12Sand = (x: number) => ({ x, y: 0, z: 4.28 });
export function g12ServicePoints(
  kind: 'water' | 'coal' | 'sand',
  r: G12Railway = 'preussen',
) {
  const sand = kind === 'sand';
  const points = sand ? g12.sand.map(g12Sand) : [g12[kind]];
  return points.map((point, i) => ({
    id: sand ? (i ? 'sand:front' : 'sand:rear') : 'tender-' + kind,
    part: sand ? ('engine' as const) : ('tender' as const),
    evidence: 'provisional' as const,
    position: {
      ...point,
      x: point.x - (sand ? g12.engineCenter : g12.tenderCenter - g12Inset(r)),
    },
  }));
}
