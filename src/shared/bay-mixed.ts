const common = {
  length: 10,
  half: 3.625,
  centers: [-2.9, -1.45, 0, 1.45, 2.9],
  number: '47 201',
  vents: [] as number[],
};
export const bayMixed = {
  bayNmi: {
    ...common,
    name: 'Nmi · Bayern 278 I',
    seats: 0,
    lamps: [] as number[],
  },
  bayCig: {
    ...common,
    name: 'Cig Bay 96 · Bayern 278 II',
    seats: 40,
    lamps: [-3.57, 0, 3.57],
  },
  bayNwl: {
    name: 'Nwl · Bayern 280',
    length: 11.6,
    half: 4.55,
    number: '47 701',
    centers: [] as number[],
    lamps: [] as number[],
    vents: [] as number[],
    seats: 0,
  },
};
export type MixedKey = keyof typeof bayMixed;
export const mixedKeys = Object.keys(bayMixed) as MixedKey[];
export const isMixed = (v: string): v is MixedKey => Object.hasOwn(bayMixed, v);
export const mixedGoods = (key: string) => key === 'bayNmi' || key === 'bayNwl';
export function mixedNumber(key: string, serial: number) {
  if (!isMixed(key)) return;
  if (key === 'bayNwl')
    return String(serial <= 3 ? 47700 + serial : 48000 + serial);
  return String(serial <= 50 ? 47200 + serial : 49050 + serial);
}
export function mixedFill(model: string, load: number, capacity: number) {
  if (model !== bayMixed.bayNmi.name && model !== bayMixed.bayNwl.name) return;
  return capacity > 0 ? Math.min(4, Math.ceil((4 * load) / capacity)) : 0;
}
