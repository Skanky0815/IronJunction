const half = 9.262,
  joint = -2.54,
  tenderFront = -2.84;
const at = (x: number, y: number, z: number) => ({ x, y, z });
const water = (s: number) => at(-7.99, 1.02 * s, 2.875);
export const P35N = {
  model: 'Bayerische P 3/5 N',
  short: 'P 3/5 N',
  serial: '3801',
  half,
  joint,
  tenderFront,
  engineCenter: (half + joint) / 2,
  tenderCenter: (tenderFront - half) / 2,
  leading: 6.85,
  rear: -7.287,
  front: -4.27,
  radius: 0.82,
  drive: [-0.2, 1.7, 3.6],
  axles: [-8.062, -6.512, -5.045, -3.495, -0.2, 1.7, 3.6, 5.75, 7.95],
  chimney: at(6.76, 0, 4.55),
  valve: at(0.28, 0, 4.03),
  cylinder: at(6.56, 1.14, 0.54),
  sand: at(3.43, 0, 3.98),
  sandHinge: at(3.22, 0, 3.95),
  doorHinge: at(7.59, 0.726, 2.72),
  coal: at(-5.35, 0, 3.32),
  water,
  waterHinge: (s: number) => at(-8.36, s * 1.02, 2.835),
  entryHinge: (s: number) => at(-2.04, s * 1.438, 1.585),
  frontStep: at(-2.275, 1.52, 0.805),
  rearStep: at(-8.72, 1.15, 0.485),
};
export const p35nOffset = (unit: 'engine' | 'tender') =>
  unit === 'engine' ? -P35N.engineCenter : -P35N.tenderCenter;
export const p35nServicePoints = (kind: 'water' | 'coal' | 'sand') =>
  bavarianServicePoints(kind, P35N);
export function bavarianServicePoints(
  kind: 'water' | 'coal' | 'sand',
  g: Pick<
    typeof P35N,
    'water' | 'sand' | 'coal' | 'engineCenter' | 'tenderCenter'
  >,
) {
  const part = kind === 'sand' ? ('engine' as const) : ('tender' as const);
  const inlet = (id: string, q: typeof P35N.sand) => ({
    id,
    part,
    position: {
      ...q,
      x: q.x - (part === 'engine' ? g.engineCenter : g.tenderCenter),
    },
    evidence: 'provisional' as const,
  });
  if (kind === 'water')
    return [inlet('water-left', g.water(-1)), inlet('water-right', g.water(1))];
  return [inlet(kind === 'sand' ? 'sand:front' : 'tender-coal', g[kind])];
}
