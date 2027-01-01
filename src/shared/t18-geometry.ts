export const t18Keys = ['t18', 't18-wuerttemberg', 't18-elsass'];
export const t18Models = {
  preussen: 'Preußische T 18',
  elsass: 'Elsaß-Lothringische T 18',
  wuerttemberg: 'Württembergische T 18',
};
export const isT18 = (model: string) =>
  Object.values(t18Models).includes(model);
export const t18Entries = <T>(value: T) => ({
  [t18Models.preussen]: value,
  [t18Models.elsass]: value,
  [t18Models.wuerttemberg]: value,
});
export const t18Numbers = {
  preussen: 'T 18 · 8404',
  elsass: 'T 18 · 8419',
  wuerttemberg: 'T 18 · 1123',
};
export const T18 = {
  shunter: { x: -4.065, y: 1.7, z: 0.788 },
  length: 14.8,
  radius: 0.825,
  pivot: 4.75,
  halfWheelbase: 1.1,
  chimney: { x: 5.02, y: 0, z: 4.145 },
  valve: { x: -2, y: 0, z: 3.91 },
  cylinder: { x: 4.59, y: 1.14, z: 0.55 },
  coal: { x: -6.26, y: 0, z: 2.75 },
  sand: { x: 0.26, y: 0, z: 3.985 },
  water: (s: number) => ({ x: 0.37, y: s * 1.12, z: 2.826 }),
};
export function t18ServicePoints(kind: 'coal' | 'water' | 'sand') {
  const inlet = (id: string, position: typeof T18.coal) => ({
    id,
    position,
    part: 'body' as const,
    evidence: 'provisional' as const,
  });
  if (kind === 'water')
    return [
      inlet('water-left', T18.water(-1)),
      inlet('water-right', T18.water(1)),
    ];
  return [inlet(kind === 'coal' ? 'coal-box' : 'sand', T18[kind])];
}
