export const ptlModels = {
  bayern: 'Bayerische PtL 2/2',
  preussen: 'Preußische T 2 (Glaskasten)',
};
export const ptlKeys = ['ptl', 'ptl-preussen'];
export const isPtl = (model: string) =>
  model === ptlModels.bayern || model === ptlModels.preussen;
export const ptlEntries = <const T>(value: T) => ({
  [ptlModels.bayern]: value,
  [ptlModels.preussen]: value,
});
export const altonaNumber = 'T 2 · 6081';
export const PTL = {
  length: 7.004,
  radius: 0.503,
  chimney: { x: 1.58, y: 0, z: 4.24 },
  cylinder: { x: 2.65, y: 1.09, z: 0.35 },
  valve: { x: -0.52, y: 0, z: 4.01 },
  coal: { x: -2.1, y: 0, z: 4.024 },
  sand: { x: -1.16, y: 0, z: 3.805 },
  water: (s: number) => ({ x: 1.31, y: s * 0.93, z: 1.34 }),
  waterHinge: (s: number) => ({ x: 1.12, y: s * 0.93, z: 1.315 }),
  coalHinge: { x: -1.73, y: 0, z: 4.024 },
  sandHinge: { x: -1.325, y: 0, z: 3.76 },
  doorHinge: { x: 1.9, y: 0.46, z: 2.065 },
  platform: (end: number) => ({ x: end * 2.36, y: 0.78, z: 1.264 }),
  step: (end: number) => ({ x: end * 2.55, y: 1.37, z: 0.42 }),
};
export function ptlServicePoints(kind: 'water' | 'coal' | 'sand') {
  const inlet = (id: string, position: typeof PTL.coal) => ({
    id,
    position,
    part: 'body' as const,
    evidence: 'provisional' as const,
  });
  if (kind === 'water')
    return [
      inlet('water-left', PTL.water(-1)),
      inlet('water-right', PTL.water(1)),
    ];
  return [inlet(kind === 'coal' ? 'coal-box' : 'sand', PTL[kind])];
}
