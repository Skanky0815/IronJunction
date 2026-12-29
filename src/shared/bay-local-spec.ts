export const gwl = { name: 'GwL Bay 96', length: 8.624, base: 4.5, half: 2.9 };
export const isLocalVan = (model: string) =>
  model === swabianModels.wueGep.name ||
  model === gwl.name ||
  model === bayPost.name;
export const bayPost = {
  name: 'PwPostL Bay 06',
  length: 9.239,
  beam: 4.0075,
  deck: 3.2075,
  door: 0.19,
  floor: 1.214,
};
export const localCars = {
  bcl05: {
    name: 'BCL Bay 05',
    seats: 28,
    number: '20 056',
    length: 8.904,
    half: 2.96,
    centers: [-2.17, -0.79, 0.79, 2.17],
    lamps: [-2.55, -0.77, 0.79],
    vents: [-1.8, 1.82],
  },
  cl06a: {
    name: 'CL Bay 06a',
    seats: 37,
    number: '20 643',
    length: 8.834,
    half: 2.905,
    centers: [-2.18, -0.69, 0.75, 2.15],
    lamps: [-2.48, -1.06, 1.06],
    vents: [-1.98, 0, 2.1],
  },
  cl06b: {
    name: 'CL Bay 06b',
    seats: 31,
    number: '20 655',
    length: 8.834,
    half: 2.925,
    centers: [-2.16, -0.71, 0.71, 2.16],
    lamps: [-2.53, -0.7],
    vents: [-1.78, 0.28, 2.16],
  },
};
export const newSwabianCars = {
  ci05: {
    name: 'Ci wü 05',
    seats: 52,
    number: '2914',
    toilet: 3,
    length: 12.92,
    half: 4.96,
    centers: [-4.18, -2.72, -1.26, 0, 1.26, 2.72, 4.18],
    lamps: [-3, 0, 3],
    vents: [-1.6, 1.6],
  },
  di08: {
    name: 'Di wü 08',
    seats: 40,
    number: '11082',
    toilet: 4,
    length: 12.92,
    half: 4.96,
    centers: [-4.24, -3.03, -1.82, -0.61, 0.46, 1.68, 2.96, 4.24],
    lamps: [-3.1, 0, 3.1],
    vents: [-1.5, 1.5],
  },
};
const olderBody = {
  ...newSwabianCars.ci05,
  lamps: [-3.45, -1.15, 1.15, 3.45],
  vents: [-2.3, 0, 2.3],
};
export const olderSwabianCars = {
  wueE: { ...olderBody, name: 'Litera E · Doppelfenster', number: '2401' },
  wueE4: { ...olderBody, name: 'Litera E4 · Umzeichnung', number: '2704' },
};
export const swabianCars = { ...newSwabianCars, ...olderSwabianCars };
export const americanTruck = { bogieBase: 8.52, axleBase: 1.8 };
const americanBody = {
  length: 14.72,
  half: 5.86,
  lamps: [-5.3, -2.65, 0, 2.65, 5.3],
  vents: [-4.1, 4.1],
  seats: 60,
};
export const americanCars = {
  wueBC39: {
    ...americanBody,
    name: 'BC 39 · BCCi',
    number: '39',
    toilet: 4,
    centers: [
      -5.35, -4.58, -3.81, -3.04, -2.22, -1.36, -0.55, 0.26, 1.07, 1.88, 2.69,
      3.5, 4.37, 5.28,
    ],
  },
  wueC72: {
    ...americanBody,
    seats: 64,
    name: 'C4 72 · Wü 99',
    number: '72',
    toilet: 4,
    centers: [-5.1, -3.74, -2.38, -1.02, 0, 1.02, 2.38, 3.74, 5.1],
  },
};
export const swabianModels = {
  ...swabianCars,
  ...americanCars,
  wueGep: {
    ...americanBody,
    name: 'GEP',
    number: '13',
    toilet: -1,
    seats: 0,
    lamps: [-3.75, 3.75],
    vents: [],
    centers: [-5.22, -3.99, 3.99, 5.22],
  },
};
export const american = (v: LocalKey) =>
  v === 'wueBC39' || v === 'wueC72' || v === 'wueGep';
export type SwabianKey = keyof typeof swabianModels;
export const localModels = { ...localCars, ...swabianModels };
export type LocalKey = keyof typeof localModels;
export const swabian = (v: LocalKey): v is SwabianKey =>
  Object.hasOwn(swabianModels, v);
export const localBase = (v: LocalKey) =>
  american(v) ? americanTruck.bogieBase : swabian(v) ? 8 : 5;

export const isLocalKey = (key: string): key is LocalKey =>
  Object.hasOwn(localModels, key);
const keys = Object.keys(localModels) as LocalKey[];
export function localKey(model: string) {
  return keys.find((k) => localModels[k].name === model);
}
