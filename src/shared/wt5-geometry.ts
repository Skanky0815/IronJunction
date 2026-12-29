const point = (x: number, y: number, z: number) => ({ x, y, z });
export const WT5 = {
  model: 'Württembergische T 5',
  serial: '1205',
  length: 12.2,
  radius: 0.725,
  runner: 0.4715,
  axles: [-4.35, -1.75, 0.1, 2.25, 4.35],
  chimney: point(4.05, 0, 4.213),
  valve: point(-1.22, 0, 3.98),
  cylinder: point(3.69, 1.14, 0.47),
  step: point(-3.55, 1.49, 0.794),
  deck: 1.59,
  coal: point(-5.26, 0, 2.787),
  sand: point(0.14, 0, 3.89),
  water: (s: number) => point(0.44, 1.14 * s, 2.875),
};
export function wt5ServicePoints(kind: 'coal' | 'water' | 'sand') {
  const inlet = (id: string, position: typeof WT5.coal) => ({
    id,
    position,
    part: 'body' as const,
    evidence: 'provisional' as const,
  });
  return kind === 'water'
    ? [inlet('water-left', WT5.water(-1)), inlet('water-right', WT5.water(1))]
    : [inlet(kind, WT5[kind])];
}

export function wt5Number(index: number, use: 'purchase' | 'service') {
  const serial =
    Number(WT5.serial) + 2 * (index - 1) + (use === 'service' ? 1 : 0);
  return 'T 5 · ' + serial;
}
