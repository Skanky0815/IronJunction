const body = {
  length: 9.4,
  half: 3.4,
  seats: 32,
  centers: [-2.74, -1.28, 1.28, 2.74],
  lamps: [-1.76, 1.76],
  vents: [],
};
export const summerCars = {
  saxSummer: { ...body, name: 'Sommerwagen III', number: '6046' },
  saxFourth: { ...body, name: 'Umbau IV', number: '6047' },
};
export type SummerKey = keyof typeof summerCars;
export const summerCar = (v: string): v is SummerKey =>
  Object.hasOwn(summerCars, v);
