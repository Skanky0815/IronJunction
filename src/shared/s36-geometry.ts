const half = 10.698,
  joint = -2.49,
  tenderFront = -2.79;
const at = (x: number, y: number, z: number) => ({ x, y, z });
const water = (side: number) => at(-3.39, side * 1.04, 3.045);
export const S36 = {
  half,
  joint,
  tenderFront,
  engineCenter: (half + joint) / 2,
  tenderCenter: (tenderFront - half) / 2,
  radius: 0.935,
  leading: 8.025,
  rear: -8.365,
  front: -4.575,
  trailing: -1.05,
  chimney: at(8.04, 0, 4.515),
  valve: at(1.69, 0, 4.15),
  cylinder: at(8.04, 1.14, 0.6),
  water,
  bunkerShift: -0.75,
  coal: at(-6.66, 0, 3.7),
  sand: at(3.48, 0, 4.25),
  waterHinge: (side: number) => at(water(side).x - 0.37, water(side).y, 3.005),
  sandHinge: at(3.27, 0, 4.24),
  doorHinge: at(8.77, 0.84, 2.93),
  frontStep: at(-2, 1.39, 0.835),
  rearStep: at(-10.13, 1.16, 0.467),
};
export type S36Unit = 'engine' | 'tender';
export const s36Offset = (unit: S36Unit) =>
  unit === 'engine' ? -S36.engineCenter : -S36.tenderCenter;
export function s36ServicePoints(kind: 'sand' | 'water' | 'coal') {
  const part: S36Unit = kind === 'sand' ? 'engine' : 'tender';
  const inlet = (id: string, q: typeof S36.coal) => ({
    id,
    part,
    position: { ...q, x: q.x + s36Offset(part) },
    evidence: 'provisional' as const,
  });
  if (kind === 'water')
    return [inlet('water-left', water(-1)), inlet('water-right', water(1))];
  return [inlet(kind === 'sand' ? 'sand:front' : 'tender-coal', S36[kind])];
}
