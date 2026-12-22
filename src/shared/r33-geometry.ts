const coalDepth = 0.76,
  coalHinge = (s: number) => ({ x: -1.715, y: s * 1.005, z: 2.612 });
export const R33 = {
  length: 9.974,
  radius: 0.608,
  coalDepth,
  coalHinge,
  coal: (s: number) => ({ ...coalHinge(s), x: coalHinge(s).x + coalDepth / 2 }),
  water: (s: number) => ({ x: 0.32, y: s * 0.995, z: 2.597 }),
  sand: { x: 0.48, y: 0, z: 3.51 },
  step: (s: number) => ({ x: -3.92, y: s * 1.36, z: 0.387 }),
  chimney: { x: 3.02, y: 0, z: 4.07 },
  cylinder: { x: 3.115, y: 1.1, z: 0.31 },
  valve: { x: 1.77, y: 0, z: 4.01 },
};
export function r33ServicePoints(kind: 'water' | 'coal' | 'sand') {
  const inlet = (id: string, position: typeof R33.sand) => ({
    id,
    position,
    part: 'body' as const,
    evidence: 'provisional' as const,
  });
  return kind === 'sand'
    ? [inlet(kind, R33.sand)]
    : [
        inlet(kind + '-left', R33[kind](-1)),
        inlet(kind + '-right', R33[kind](1)),
      ];
}
