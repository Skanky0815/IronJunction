import { locomotiveName } from './railways';
export const g12Numbers = {
  preussen: 'G 12 · 5593',
  baden: 'G 12 · 1034',
  wuerttemberg: 'G 12 · 1901',
  sachsen: 'XIII H · 1185',
};
export const regions = ['baden', 'wuerttemberg', 'sachsen'] as const;

export const g12Railways = ['preussen', ...regions] as const;
export type G12Railway = (typeof g12Railways)[number];
export const g12Short = (r: G12Railway) =>
  r === 'sachsen' ? 'XIII H' : 'G 12';
export const g12Model = (r: G12Railway) => locomotiveName(r, g12Short(r));
export const g12Keys = ['g12', ...regions.map((r) => 'g12-' + r)];
export function g12Entries<T>(get: (r: G12Railway) => T): Record<string, T> {
  return Object.fromEntries(g12Railways.map((r) => [g12Model(r), get(r)]));
}
const models = new Map(g12Railways.map((r) => [g12Model(r), r]));
export const isG12 = (model: string) => models.has(model);
export const earlyKeys = ['g121', 'g121-sachsen'] as const;
export type EarlyKey = (typeof earlyKeys)[number];
export const earlyTypes = {
  g121: {
    model: 'Preußische G 12.1',
    number: 'G 12.1 · 5551',
    length: 20.34,
    tender: 'pr 2′2′ T 21,5',
    administration: 'preussen',
  },
  'g121-sachsen': {
    model: 'Sächsische XIII H (1917)',
    number: 'XIII H · 1165',
    length: 20.703,
    tender: 'sä 2′2′ T 21',
    administration: 'sachsen',
  },
} as const;
export function earlyEntries<T>(get: (k: EarlyKey) => T): Record<string, T> {
  return Object.fromEntries(
    earlyKeys.map((k) => [earlyTypes[k].model, get(k)]),
  );
}
export const earlyKey = (model: string) =>
  earlyKeys.find((k) => earlyTypes[k].model === model);
export const hasG12Chassis = (model: string) =>
  isG12(model) || !!earlyKey(model);
export function g12Region(model: string) {
  const r = models.get(model);
  return r === 'preussen' ? undefined : r;
}
