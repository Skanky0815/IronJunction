const at = (x: number, y: number, z: number) => ({ x, y, z });
export const DII = {
  model: 'Bayerische D II',
  serial: '2419',
  id: 'dii-2419',
  length: 9.408,
  radius: 0.608,
  axles: [1.64, -0.16, -1.96],
  chimney: at(2.84, 0, 4.065),
  valve: at(1.47, 0, 3.98),
  cylinder: at(2.975, 1.1, 0.31),
  hinge: at(3.43, 0.605, 2.36),
  sand: at(0.23, 0, 3.44),
  water: (s: number) => at(0.49, s * 0.998, 2.574),
  coal: at(-1.25, -1, 2.561),
  coalHinge: at(-1.68, -1, 2.561),
  door: (s: number) => at(-3.805, s * 1.298, 1.495),
  topLamp: at(3.355, 0, 3.319),
  step: (s: number) => at(-3.59, s * 1.36, 0.387),
  lamp: (s: number, k: number) =>
    at(s > 0 ? 3.92 : -4.05, k * 0.95, s > 0 ? 1.807 : 2.02),
};
export function diiServicePoints(kind: 'water' | 'coal' | 'sand') {
  const inlet = (id: string, position: typeof DII.sand) => ({
    id,
    position,
    part: 'body' as const,
    evidence: 'provisional' as const,
  });
  return kind === 'water'
    ? [inlet('water-left', DII.water(-1)), inlet('water-right', DII.water(1))]
    : [inlet(kind, DII[kind])];
}
