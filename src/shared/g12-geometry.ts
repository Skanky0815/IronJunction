import {
  earlyTypes,
  type EarlyKey,
  earlyKeys,
  hasG12Chassis,
  type G12Railway,
} from './g12-family';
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

export const earlyType = (extra: number) =>
  earlyKeys.find(
    (k) => Math.abs(earlyTypes[k].length - length - extra) < 0.00001,
  );
export const cassel = {
  ...g12,
  extension: earlyTypes.g121.length - length,
  sand: [2.56, 6.16],
  drive: 2.88,
  axles: [-3.23, -1.55, 0, 1.58, 3.16],
  leading: 9.28,
  tender: [-7.9, -6.47, -5.11, -3.55],
  cylinderShift: 1.04,
  bonnetX: 3.74,
  chimney: 8.17,
  coverShift: 1.43,
  rodExtension: 0.4075,
};
export const earlyDeckTop = 1.6;
export const earlyDrop = 1.68 - earlyDeckTop;
export const earlyEngineCenter = g12.engineCenter + cassel.extension / 2;
const earlyTail = (k: EarlyKey) =>
  earlyTypes[k].length - earlyTypes.g121.length;
export function earlyCoal(key: EarlyKey) {
  return key !== 'g121-sachsen'
    ? { ...g12.coal, z: 3.23 }
    : { x: -4.61 - earlyTail(key) / 4, y: 0, z: 3.7 };
}
export function earlyServicePoints(
  kind: 'water' | 'coal' | 'sand',
  key: EarlyKey,
) {
  const points = g12ServicePoints(kind);
  if (kind === 'sand') {
    const single = key !== 'g121-sachsen';
    return points.slice(single ? 1 : 0).map((w, i) => ({
      ...w,
      position: {
        x: (single ? cassel.bonnetX : cassel.sand[i]) - earlyEngineCenter,
        y: 0,
        z: (single ? 4.3 : 4.28) - earlyDrop,
      },
    }));
  }
  if (kind === 'water') return points;
  const coal = earlyCoal(key);
  return [
    {
      ...points[0],
      position: { ...coal, x: coal.x - g12.tenderCenter + earlyTail(key) / 2 },
    },
  ];
}
export const engineExtension = (extra: number) =>
  earlyType(extra) ? cassel.extension : 0;
export const saxonTenderExtension = 0.3;
export const g12Length = (r: G12Railway) =>
  r === 'baden'
    ? 18.475
    : g12.length + (r === 'sachsen' ? saxonTenderExtension : 0);
export const g12Inset = (r: G12Railway) =>
  Math.max(0, (g12.length - g12Length(r)) / 2);
export const g12Extension = (v: { model: string; length: number }) =>
  hasG12Chassis(v.model) ? v.length - g12.length : 0;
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
