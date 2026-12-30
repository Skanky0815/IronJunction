const body = {
  length: 14.72,
  half: 5.86,
  lamps: [-4.3, -1.42, 1.42, 4.3],
  vents: [],
  toilet: -1,
};
function windows(n: number) {
  return Array.from({ length: n }, (_, i) => ((i - (n - 1) / 2) * 11.2) / n);
}
const second = {
  ...body,
  seats: 56,
  centers: windows(10),
  family: 'B',
} as const;
const third = {
  ...body,
  seats: 64,
  centers: windows(12),
  family: 'C',
} as const;
export const earlyCars = {
  wueA: {
    ...body,
    family: 'A' as const,
    name: 'Litera A · I./II. Klasse',
    number: '1',
    seats: 44,
    centers: [-5.08, -4.04, -3, -1.96, -0.92, 0.12, 1.39, 2.61, 3.83, 5.05],
  },
  wueB: { ...second, name: 'Litera B · II. Klasse', number: '1' },
  wueBOlive: {
    ...second,
    name: 'Litera B · II. Klasse · olivgrün',
    number: '100',
  },
  wueC: { ...third, name: 'Litera C · III. Klasse', number: '1' },
  wueCIV: { ...third, name: 'Litera C · IV. Klasse', number: '2' },
};
export type EarlyKey = keyof typeof earlyCars;
export const earlyKeys = Object.keys(earlyCars) as EarlyKey[];
export const earlyCar = (key: string): key is EarlyKey =>
  Object.hasOwn(earlyCars, key);
