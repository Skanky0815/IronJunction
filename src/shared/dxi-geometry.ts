const bunkerRear = -4.18,
  coalHinge = { x: -3.73, y: 0, z: 2.42 };
const coalDepth = coalHinge.x - bunkerRear + 0.055;
export const DXI = {
  length: 9.288,
  radius: 0.503,
  rear: -2.63,
  bunkerRear,
  coalDepth,
  coalHinge,
  coal: { ...coalHinge, x: coalHinge.x - coalDepth / 2 },
  water: (s: number) => ({ x: 1.04, y: s * 0.99, z: 2.465 }),
  sand: { x: 1.5, y: 0, z: 3.23 },
  chimney: { x: 3.07, y: 0, z: 4.04 },
  cylinder: { x: 3.35, y: 1.1, z: 0.31 },
  valve: { x: 0.01, y: 0, z: 3.56 },
  step: (end: number) => ({ x: end > 0 ? 2.12 : -2.96, y: 1.36, z: 0.403 }),
};
export function dxiServicePoints(kind: 'water' | 'coal' | 'sand') {
  const inlet = (id: string, position: typeof coalHinge) => ({
    id,
    position,
    part: 'body' as const,
    evidence: 'provisional' as const,
  });
  return kind === 'water'
    ? [inlet('water-left', DXI.water(-1)), inlet('water-right', DXI.water(1))]
    : [inlet(kind === 'coal' ? 'coal-box' : 'sand', DXI[kind])];
}
