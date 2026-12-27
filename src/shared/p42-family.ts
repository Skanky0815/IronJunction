import { P42 } from './s3-geometry';
export const p42Models = {
  p42: 'Preußische P 4.2',
  p42m: 'Mecklenburgische VII',
  p42o: 'Oldenburgische P 4.2',
};
export const p42Keys = ['p42', 'p42m', 'p42o'] as const;
export const p42Key = (model: string) =>
  p42Keys.find((k) => p42Models[k] === model);
export const isP42 = (model: string) => !!p42Key(model);
export const p42Entries = <const T>(value: T) => ({
  [p42Models.p42]: value,
  [p42Models.p42m]: value,
  [p42Models.p42o]: value,
});
export const oldenburgCoal = { ...P42.coal, z: 3.22 };
export function passengerNumber(model: string, serial: number) {
  if (model === p42Models.p42m) return 'VII · ' + (203 + serial);
  if (model === p42Models.p42o)
    return 'P 4.2 · ' + (serial <= 5 ? 173 + serial : 182 + serial);
}
