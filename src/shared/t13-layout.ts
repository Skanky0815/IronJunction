const union = {
  length: 11.1,
  axles: [-2.3, -0.65, 1, 3.05],
  radius: 0.625,
  height: 4.2,
};
const hotUnion = { ...union, axles: [-2.225, -0.65, 1, 3.05] };
export const t13Layouts = {
  t131p: { ...hotUnion, model: 'Preußische T 13.1', number: 'T 13.1 · 7910' },
  t131: { ...hotUnion, model: 'Oldenburgische T 13.1', number: 'T 13.1 · 286' },
  t13: { ...union, model: 'Preußische T 13', number: 'T 13 · 7901' },
  t13o: { ...union, model: 'Oldenburgische T 13', number: 'T 13 · 219' },
  t13el: { ...union, model: 'Elsaß-Lothringische T 13', number: 'T 13 · 7902' },
};
export type UnionKey = keyof typeof t13Layouts;
export const wetKeys = ['t13', 't13o', 't13el'] as const;
export const t13Keys = [...wetKeys, 't131', 't131p'] as const;
export const isT13 = (key: string): key is UnionKey =>
  Object.hasOwn(t13Layouts, key);

export const t13Entries = <T>(value: T) =>
  Object.fromEntries(t13Keys.map((k) => [t13Layouts[k].model, value]));
export const t13Sand = { x: 0.12, y: 0, z: 3.67 };
export const t13Coal = { x: -4.41, y: 0, z: 2.745 };
export const t13Ladder = { x: -3.35, y: 1.5, z: 0.955 };
export const t13Model = (model: string) =>
  t13Keys.find((k) => t13Layouts[k].model === model);
export function unionNumber(model: string, serial: number) {
  const key = t13Model(model);
  if (!key) return;
  if (key === 't131' || key === 't131p')
    return 'T 13.1 · ' + ((key === 't131' ? 285 : 7909) + serial);
  const oldenburg = [219, 220, 221, 222, 239, 240, 264, 265, 277, 278];
  const number =
    key === 't13o' ? (oldenburg[serial - 1] ?? 268 + serial) : 7900 + serial;
  return 'T 13 · ' + number;
}
