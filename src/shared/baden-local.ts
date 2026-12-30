const body = {
  length: 13.66,
  half: 5.33,
  lamps: [-3.6, 0, 3.6],
  vents: [-2.7, -0.9, 0.9, 2.7],
};
export const badenFirst = {
  badBi12: {
    ...body,
    name: 'Bi bad 12',
    number: '1229',
    seats: 44,
    centers: [-4.47, -2.63, -0.79, 0.58, 1.94, 3.96],
    toilet: 3,
  },
  badCi01: {
    ...body,
    name: 'Ci bad 01',
    number: '13717',
    seats: 60,
    centers: [-4.6, -3.2, -1.8, -0.51, 0.56, 1.86, 3.26, 4.66],
    toilet: 4,
  },
};
export const baden11 = {
  badBCi11: {
    ...body,
    name: 'BCi bad 11',
    number: '1420',
    seats: 52,
    centers: [-4.47, -2.62, -1.23, 0.04, 1.51, 2.98, 4.45],
    toilet: 2,
    vents: [-2.62, -1.23, 0.78, 2.25, 4.45],
  },
  badDi11: {
    ...body,
    name: 'Di bad 11',
    number: '13500',
    seats: 44,
    centers: [-4.49, -2.58, -0.67, 0.69, 2.08, 4.26],
    toilet: 3,
    vents: [-2.58, -1.63, 0.69, 2.08],
  },
};
export const badenCars = { ...badenFirst, ...baden11 };
export type BadenKey = keyof typeof badenCars;
export const badenKeys = Object.keys(badenCars) as BadenKey[];
export const badenCar = (v: string): v is BadenKey =>
  Object.hasOwn(badenCars, v);
