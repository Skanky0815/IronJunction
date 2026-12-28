const coverZ = (x: number) => 3.232 + (x + 6.14) * 0.084;
const lid = (s: number) => ({
  x: -6.99,
  y: s * 0.96,
  z: coverZ(-6.99) + 0.055,
});
const short = 'Gt 2×4/4';
export const GT44 = {
  short,
  axles: [-6.1, -4.6, -3.1, -1.6],
  step: { x: -4.98, y: 1.42, z: 0.408 },
  doorHinge: { x: 7.063, y: 0.736, z: 2.77 },
  model: `Bayerische ${short}`,
  serial: '5751',
  length: 17.5,
  radius: 0.608,
  spacing: 7.7,
  chimney: { x: 5.94, y: 0, z: 4.22 },
  cylinder: { x: 7.21, y: 1.44, z: 0.25 },
  rearCylinder: { x: -0.23, y: 1.36, z: 0.36 },
  coverZ,
  lid,
  coal: lid(-1),
  sand: { x: 2.61, y: 0, z: 4.27 },
  water: (s: number) => ({ x: 2.31, y: s * 1.16, z: 2.77 }),
};

export function gt44ServicePoints(kind: 'coal' | 'water' | 'sand') {
  const inlet = (id: string, position: typeof GT44.sand) => ({
    id,
    position,
    part: 'body' as const,
    evidence: 'provisional' as const,
  });
  if (kind === 'sand') return [inlet('sand', GT44.sand)];
  const position = kind === 'water' ? GT44.water : GT44.lid;
  return [
    inlet(kind + '-left', position(-1)),
    inlet(kind + '-right', position(1)),
  ];
}
