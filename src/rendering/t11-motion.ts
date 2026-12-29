export type T11Motion = {
  joint?: number;
  rotation: number;
  water: number;
  coal: number;
  sand: number;
};
export const T11_REST: T11Motion = { rotation: 0, water: 0, coal: 0, sand: 0 };
export const t11Opening = (value: number) => Math.max(0, Math.min(1, value));
