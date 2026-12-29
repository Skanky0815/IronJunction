const point = (x: number, y: number, z: number) => ({ x, y, z });
export const VIB = {
  model: 'Badische VI b',
  serial: '279',
  length: 11.764,
  radius: 0.74,
  runner: 0.495,
  axles: [-4.2, -1.7, 0, 1.7, 4.2],
  chimney: point(3.93, 0, 4.15),
  valve: point(2.56, 0, 3.98),
  cylinder: point(3.69, 1.14, 0.47),
  step: point(-3.33, 1.49, 0.794),
  boilerZ: 2.55,
  cabOffset: 0.47,
  deck: 1.65,
  coal: point(-5.04, 0, 2.85),
  sand: point(-0.98, 0, 3.72),
  water: (s: number) => point(0.12, 1.14 * s, 2.945),
};
export function vibServicePoints(kind: 'coal' | 'water' | 'sand') {
  const inlet = (id: string, position: typeof VIB.coal) => ({
    id,
    position,
    part: 'body' as const,
    evidence: 'provisional' as const,
  });
  return kind === 'water'
    ? [inlet('water-left', VIB.water(-1)), inlet('water-right', VIB.water(1))]
    : [inlet(kind, VIB[kind])];
}

export function vibNumber(index: number, use: 'purchase' | 'service') {
  const serial =
    Number(VIB.serial) + 2 * (index - 1) + (use === 'service' ? 1 : 0);
  return 'VI b · ' + serial;
}
