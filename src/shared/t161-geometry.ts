export const T161_EL = {
  model: 'Elsaß-Lothringische T 16.1',
  number: 'T 16.1 · 8114',
};
export const isT161 = (model: string) =>
  model === 'Preußische T 16.1' || model === T161_EL.model;
export const t161Entries = <T>(value: T) => ({
  'Preußische T 16.1': value,
  [T161_EL.model]: value,
});
const boilerZ = 2.7;
export const T161 = {
  boilerZ,
  length: 12.66,
  radius: 0.675,
  axles: [-2.72, -1.27, 0.18, 1.63, 3.08],
  stroke: 0.66,
  doorHinge: { x: 5.29, y: -0.77, z: boilerZ },
  coalHinge: { x: -4.89, y: 0, z: 2.974 },
  waterHinge: (s: number) => ({ x: 0.34, y: s * 0.854, z: 2.89 }),
  chimney: { x: 4.56, y: 0, z: boilerZ + 1.69 },
  cylinder: { x: 4.88, y: 1.14, z: 0.47 },
  valve: { x: -2.04, y: 0, z: boilerZ + 0.99 },
  coal: { x: -5.215, y: 0, z: 2.946 },
  water: (side: number) => ({ x: 0.34, y: side * 1.07, z: 2.895 }),
  sand: [-1.59, 2.61].map((x) => ({ x, y: 0, z: boilerZ + 1.01 })),
};

export function t161ServicePoints(kind: 'coal' | 'water' | 'sand') {
  const inlet = (id: string, position: typeof T161.coal) => ({
    id,
    position,
    part: 'body' as const,
    evidence: 'provisional' as const,
  });
  if (kind === 'coal') return [inlet('coal-box', T161.coal)];
  if (kind === 'sand')
    return T161.sand.map((p, i) => inlet(i ? 'sand:front' : 'sand:rear', p));
  return [
    inlet('water-left', T161.water(-1)),
    inlet('water-right', T161.water(1)),
  ];
}
