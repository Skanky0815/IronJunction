export const ITV = {
  serial: '1394',
  model: 'Sächsische I TV',
  length: 11.62,
  radius: 0.63,
  pivot: 2.85,
  doorHinge: { x: 4.27, y: 0.605, z: 2.48 },
  chimney: { x: 3.34, y: 0, z: 4.15 },
  valve: { x: 1.71, y: 0, z: 3.99 },
  rearCylinder: { x: 0.575, y: 1.1, z: 0.285 },
  cylinder: { x: 0.63, y: 1.1, z: 0.36 },
  coal: { x: -4.58, y: 0, z: 2.827 },
  coalHinge: { x: -4.055, y: 0, z: 2.833 },
  water: (s: number) => ({ x: 1.39, y: s * 1.043, z: 2.72 }),
  sand: { x: 0.13, y: 0, z: 3.93 },
  step: { x: -3.505, y: 1.63, z: 0.931 },
};
export function itvServicePoints(kind: 'coal' | 'water' | 'sand') {
  const inlet = (id: string, position: typeof ITV.sand) => ({
    id,
    position,
    part: 'body' as const,
    evidence: 'provisional' as const,
  });
  return kind === 'water'
    ? [inlet('water-left', ITV.water(-1)), inlet('water-right', ITV.water(1))]
    : [inlet(kind, ITV[kind])];
}
