import type { VillageSite } from '../scenery';

export const stationHouses: VillageSite[] = [
  ['single-rear', 167, -34, 0.06],
  ['double-rear', 184, -35, 0],
  ['single-rear', 232, -34, 0],
  ['double-rear', 266, -35, 0],
  ['single-rear', 322, -35, -0.05],
  ['double-rear', 335.5, -36, 0.05],
];

export const gardenDetails: VillageSite[] = [
  ['shed', 175, -42, 0.08],
  ['laundry', 194, -40, Math.PI / 2],
  ['pump', 175, -30, 0],
  ['garden', 282, -38, Math.PI],
  ['garden', 288, -38, Math.PI],
  ['shed', 255, -42, 0],
  ['bench', 256, -31, 0],
  ['bed', 316, -38, 0],
  ['laundry', 327.5, -43, Math.PI / 2],
  ['milk', 329, -30, 0],
];

export const forecourt: VillageSite[] = [
  ['bench', 263, -19, Math.PI],
  ['bench', 278, -19, Math.PI],
  ['advert', 284, -21, 0],
  ['milk', 282, -11, Math.PI],
];

export const paving: [number, number, number, number][] = [
  [72, -23, 183, 2],
  [255, -23, 32, 6],
  [260, -17, 4.5, 11.8],
  [275.5, -17, 8, 11.8],
  [264.5, -9, 11, 3.8],
  [287, -23, 24, 2],
];

export const streetLamps = [
  80, 114, 148, 183, 218, 250, 261, 274, 286, 307,
].map((x) => ({ x, y: -21.25 }));
