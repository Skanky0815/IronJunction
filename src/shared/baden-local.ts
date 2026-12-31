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
export const baden90 = {
  badBCi95: {
    name: 'BCi bad 95',
    number: '1397',
    length: 12.03,
    half: 4.515,
    seats: 44,
    centers: [-3.63, -1.98, -0.65, 0.63, 2.1, 3.57],
    toilet: 2,
    lamps: [-2.8, 0.64, 2.84],
    vents: [-3.63, -0.65, 2.1],
  },
  badBi98: {
    name: 'Bi bad 98',
    number: '12305',
    length: 11.61,
    half: 4.305,
    seats: 36,
    centers: [-3.32, -1.55, 0, 1.55, 3.32],
    toilet: 2,
    lamps: [-2.44, 2.44],
    vents: [-3.32, 0, 3.32],
  },
};
export type Baden90Key = keyof typeof baden90;
export const baden90Keys = Object.keys(baden90) as Baden90Key[];
export const badenCi = {
  badCi92: {
    name: 'Ci bad 92',
    number: '1365',
    length: 11.16,
    half: 4.08,
    seats: 44,
    centers: [-3.34, -1.98, -0.65, 0.64, 1.98, 3.34],
    toilet: 2,
    lamps: [-2.66, 0.64, 2.66],
    vents: [-1.98, -0.65, 1.98],
  },
  badCi10: {
    name: 'Ci bad 10',
    number: '13625',
    length: 12.94,
    half: 4.97,
    seats: 70,
    centers: [-4.32, -3.06, -1.8, -0.55, 0.57, 1.8, 3.06, 4.32],
    toilet: 4,
    lamps: [-3.68, -1.18, 1.8, 3.68],
    vents: [-3.06, -0.55, 0.57, 3.06],
  },
};
export type BadenCiKey = keyof typeof badenCi;
export const badenCiKeys = Object.keys(badenCi) as BadenCiKey[];
export const badenTruck = { bogieBase: 11.5, axleBase: 2.5 };
const longBody = { length: 17.31, half: 7.155 };
export const badenFour = {
  badABBi96: {
    ...longBody,
    name: 'ABBi bad 96',
    number: '11110',
    seats: 52,
    centers: [-6, -3.93, -2.36, -1.02, 0.73, 2.48, 4.23, 5.98],
    toilet: 2,
    lamps: [-6, -3.93, -1.02, 2.48, 5.98],
    vents: [-4.97, -2.36, 0.73, 4.23],
  },
  badCCi97: {
    ...longBody,
    name: 'CCi bad 97',
    number: '11811',
    seats: 68,
    centers: [-6.28, -4.66, -3.04, -1.42, 0, 1.42, 3.04, 4.66, 6.28],
    toilet: 4,
    lamps: [-5.47, -2.23, 2.23, 5.47],
    vents: [-6.28, -3.04, 0, 3.04, 6.28],
  },
};
export const baden99 = {
  badABBi99: { ...badenFour.badABBi96, name: 'ABBi bad 99', number: '13017' },
  badCCi99: {
    name: 'CCi bad 99',
    number: '13038',
    seats: 72,
    length: 17.3,
    half: 7.15,
    centers: [-6.37, -4.91, -3.45, -1.99, -0.72, 0.55, 2.01, 3.47, 4.93, 6.39],
    toilet: 4,
    lamps: [-5.64, -2.72, 0.55, 3.47, 6.39],
    vents: [-6.37, -3.45, -0.72, 2.01, 4.93],
  },
};
export type Baden99Key = keyof typeof baden99;
export const baden99Keys = Object.keys(baden99) as Baden99Key[];
export const baden99Car = (v: string): v is Baden99Key =>
  Object.hasOwn(baden99, v);
export const pairedAB = (v: string) => v === 'badABBi96' || v === 'badABBi99';
export type BadenFourKey = keyof typeof badenFour;
export const badenFourKeys = Object.keys(badenFour) as BadenFourKey[];
export const badenBogieCar = (v: string): v is BadenFourKey =>
  Object.hasOwn(badenFour, v);
export const badenWide = {
  badABBi03: {
    name: 'ABBi bad 03',
    number: '14424',
    length: 18.24,
    half: 7.62,
    seats: 49,
    centers: [-6.46, -4.2, -2.52, -1.03, 0.82, 2.67, 4.52, 6.37],
    toilet: 2,
    lamps: [-6.46, -4.2, -1.03, 2.67, 6.37],
    vents: [-5.33, -2.52, 0.82, 4.52],
  },
  badABCCi02: {
    name: 'ABCCi bad 02',
    number: '14448',
    length: 17.83,
    half: 7.415,
    seats: 52,
    centers: [-6.31, -4.38, -2.48, -1.01, 0.12, 1.56, 3.21, 4.86, 6.51],
    toilet: 3,
    lamps: [-6.31, -2.48, 1.56, 4.86],
    vents: [-4.38, -1.01, 0.12, 3.21, 6.51],
  },
  badCCi02: {
    name: 'CCi bad 02',
    number: '14467',
    length: 18.08,
    half: 7.54,
    seats: 72,
    centers: [-6.72, -5.18, -3.64, -2.1, -0.77, 0.57, 2.11, 3.65, 5.19, 6.73],
    toilet: 4,
    lamps: [-6.72, -3.64, 0.57, 3.65, 6.73],
    vents: [-5.18, -2.1, -0.77, 2.11, 5.19],
  },
};
export type BadenWideKey = keyof typeof badenWide;
export const badenWideKeys = Object.keys(badenWide) as BadenWideKey[];
export const badenWideCar = (v: string): v is BadenWideKey =>
  Object.hasOwn(badenWide, v);
export const cid87 = {
  name: 'Cid 87',
  number: '7963',
  length: 10.36,
  half: 3.68,
  seats: 40,
  centers: [-2.88, -1.44, 0, 1.44, 2.88],
  toilet: -1,
  lamps: [-2.16, 2.16],
  vents: [],
};
export const badenCars = {
  ...badenFirst,
  ...baden11,
  ...baden90,
  ...badenCi,
  ...badenFour,
  ...baden99,
  ...badenWide,
  badCid87: cid87,
};
export type BadenKey = keyof typeof badenCars;
export const badenKeys = Object.keys(badenCars) as BadenKey[];
export const badenCar = (v: string): v is BadenKey =>
  Object.hasOwn(badenCars, v);
export const middleClassSigns = (v: string) =>
  v === 'badABCCi02' ? [badenWide.badABCCi02.centers[1]] : [];
