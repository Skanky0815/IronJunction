import { T3_GEOMETRY } from './t3-geometry';
export const t3Regions = {
  t3ma: {
    model: 'Mecklenburgische T 3a',
    number: 'T 3a · 555',
    administration: 'mecklenburg',
    badge: 'T 3a',
  },
  t3mb: {
    model: 'Mecklenburgische T 3b (Allan)',
    number: 'T 3b · 597',
    administration: 'mecklenburg',
    badge: 'T 3b',
  },
  t3mh: {
    model: 'Mecklenburgische T 3b (Heusinger)',
    number: 'T 3b · 595',
    administration: 'mecklenburg',
    badge: 'T 3b',
  },
  t3o: {
    model: 'Oldenburgische T 3 (Heberlein)',
    number: 'T 3 · 123',
    administration: 'oldenburg',
    badge: 'SPECHT',
  },
  t3or: {
    model: 'Oldenburgische T 3 (Rangierdienst)',
    number: 'T 3 · 196',
    administration: 'oldenburg',
    badge: 'HÄNFLING',
  },
} as const;
export type T3Region = keyof typeof t3Regions;
export const regionalKeys = Object.keys(t3Regions) as T3Region[];
export const regionOf = (model: string) =>
  regionalKeys.find((k) => t3Regions[k].model === model);
export const regionalKey = (kind: string) =>
  regionalKeys.find(
    (k) =>
      (kind.startsWith('loco:') ? kind.slice(5) : kind.split(':')[0]) === k,
  );
export const regionalLength = 8.3;
export const regionalInset = (T3_GEOMETRY.length - regionalLength) / 2;
export const isMecklenburg = (k?: T3Region) =>
  k && t3Regions[k].administration === 'mecklenburg';
export const t3Radius = (k?: T3Region) =>
  isMecklenburg(k) ? 0.475 : T3_GEOMETRY.radius;
export const t3Crank = (k?: T3Region) => (isMecklenburg(k) ? 0.275 : 0.22);

export function t3Entries<T>(value: (key?: T3Region) => T): Record<string, T> {
  return {
    'Preußische T 3': value(),
    ...Object.fromEntries(
      regionalKeys.map((key) => [t3Regions[key].model, value(key)]),
    ),
  };
}
const range = (start: number, n: number) =>
  Array.from({ length: n }, (_, i) => start + i);
const series = {
  t3ma: [...range(555, 40), ...range(550, 5), ...range(530, 6)],
  t3mb: range(597, 15),
  t3mh: [595, 596],
  t3o: [...range(123, 6), ...range(135, 4), 145, 146],
  t3or: [196, 194, 195],
};
export function regionalNumber(
  key: string,
  index: number,
  use: 'purchase' | 'service',
) {
  const k = regionalKey(key);
  if (!k) return;
  const i = (index - 1) * 2 + Number(use === 'service');
  const serial = series[k][i] ?? 1000 + 5 * i + regionalKeys.indexOf(k);
  return t3Regions[k].number.split(' · ')[0] + ' · ' + serial;
}
const names: Record<string, string> = {
  '123': 'SPECHT',
  '124': 'STAAR',
  '138': 'MEISE',
  '196': 'HÄNFLING',
};
export function regionalBadge(key: T3Region, number: string) {
  return isMecklenburg(key)
    ? t3Regions[key].badge
    : (names[number.split(' · ')[1]] ?? 'T 3');
}
