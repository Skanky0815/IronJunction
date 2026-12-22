export const VIC = {
  model: 'Badische VI c',
  serial: '900',
  length: 12.7,
  radius: 0.8,
  boilerZ: 2.85,
  chimney: { x: 4.18, y: 0, z: 4.65 },
  valve: { x: -1.22, y: 0, z: 4.12 },
  cylinder: { x: 3.69, y: 1.14, z: 0.47 },
  coal: { x: -5.51, y: 0, z: 3.058 },
  sand: { x: 0.14, y: 0, z: 4.16 },
  water: (s: number) => ({ x: 0.84, y: s * 1.14, z: 2.945 }),
  step: { x: -3.8, y: 1.49, z: 0.794 },
};
export function vicServicePoints(kind: 'coal' | 'water' | 'sand') {
  const inlet = (id: string, position: typeof VIC.sand) => ({
    id,
    position,
    part: 'body' as const,
    evidence: 'provisional' as const,
  });
  return kind === 'water'
    ? [inlet('water-left', VIC.water(-1)), inlet('water-right', VIC.water(1))]
    : [inlet(kind, VIC[kind])];
}
