import { bayMixed, isMixed } from './bay-mixed';
import { elGci, isGci } from './el-gci';
import { summerCar, summerCars } from './saxon-summer';
import {
  isPrLocal,
  prReleased,
  oldC,
  prLong,
  prCovered,
  prRevised,
  prAB96,
  prCompartment91,
  prDoorX,
} from './pr-local';
import {
  badenCar,
  badenCars,
  badenWideCar,
  baden99Car,
  baden90,
  badenBogieCar,
  badenTruck,
} from './baden-local';
import { earlyCar, earlyCars } from './wue-early';
export const gwl = { name: 'GwL Bay 96', length: 8.624, base: 4.5, half: 2.9 };
export const isLocalVan = (model: string) =>
  model === oldPost.name ||
  model === bayMixed.bayNmi.name ||
  model === bayMixed.bayNwl.name ||
  model === elGci.elMan.name ||
  prDoorX(model) !== undefined ||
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
  ...earlyCars,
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
export const localTruck = (v: LocalKey) =>
  baden99Car(v)
    ? { bogieBase: 11, axleBase: 2.5 }
    : badenWideCar(v)
      ? { bogieBase: v === 'badABCCi02' ? 11.4 : 11.6, axleBase: 2.5 }
      : badenBogieCar(v)
        ? badenTruck
        : americanTruck;
export const american = (v: LocalKey) =>
  baden99Car(v) ||
  badenWideCar(v) ||
  badenBogieCar(v) ||
  earlyCar(v) ||
  v === 'wueBC39' ||
  v === 'wueC72' ||
  v === 'wueGep';
export const hingedLocal = (v: LocalKey) =>
  v === 'bayCig' ||
  isGci(v) ||
  summerCar(v) ||
  american(v) ||
  badenCar(v) ||
  isPrLocal(v);
export const platformBodies = {
  ...swabianModels,
  ...badenCars,
  ...prReleased,
};
export const oldPost = {
  name: 'PwPost Old · vor 1897',
  length: 8.1,
  half: 3.4,
  number: '43001',
  doorOffset: 1.35,
  centers: [] as number[],
  lamps: [-1.6, 1.6],
  vents: [] as number[],
  seats: 0,
};
export const releasedPlatforms = {
  oldPost,
  ...platformBodies,
  oldC,
  ...summerCars,
  ...elGci,
  ...bayMixed,
};
export type PlatformCoachKey = keyof typeof platformBodies;
export const localModels = { ...localCars, ...releasedPlatforms };
export type LocalKey = keyof typeof localModels;
export const platformBody = (v: LocalKey): v is PlatformCoachKey =>
  Object.hasOwn(platformBodies, v);
export function localBase(v: LocalKey) {
  if (v === 'oldPost') return 4.3;
  if (v === 'oldC') return 8;
  if (isMixed(v)) return v === 'bayNwl' ? 7.3 : 5.5;
  if (isGci(v)) return 5.5;
  if (summerCar(v)) return 4;
  if (v === 'badCid87') return 5.5;
  if (v === 'badCi92') return 6.5;
  if (v === 'prBC91Car' || v === 'prPwi99' || Object.hasOwn(prAB96, v))
    return 6.5;
  if (Object.hasOwn(prCompartment91, v)) return 5;
  if (v === 'prPPost86') return 6;
  if (v.startsWith('prC83') || Object.hasOwn(prRevised, v)) return 5.5;
  if (isPrLocal(v))
    return v.startsWith('prAB83') ||
      v === 'prBC83' ||
      (Object.hasOwn(prLong, v) && !Object.hasOwn(prCovered, v))
      ? 5
      : 4;
  if (Object.hasOwn(baden90, v)) return 7.4;
  if (american(v)) return localTruck(v).bogieBase;
  return platformBody(v) ? 8 : 5;
}
export const isLocalKey = (key: string): key is LocalKey =>
  Object.hasOwn(localModels, key);
const keys = Object.keys(localModels) as LocalKey[];
export function localKey(model: string) {
  return keys.find((k) => localModels[k].name === model);
}
