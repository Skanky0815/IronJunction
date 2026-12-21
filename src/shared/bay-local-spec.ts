export const gwl = { name: 'GwL Bay 96', length: 8.624, base: 4.5, half: 2.9 };
export const isLocalVan = (model: string) =>
  model === gwl.name || model === bayPost.name;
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
export type LocalKey = keyof typeof localCars;

export const isLocalKey = (key: string): key is LocalKey =>
  Object.hasOwn(localCars, key);
const keys = Object.keys(localCars) as LocalKey[];
export function localKey(model: string) {
  return keys.find((k) => localCars[k].name === model);
}
