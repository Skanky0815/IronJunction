import { countryLane, strips } from '../country-lanes';
import type { VillageSite } from '../scenery';

export const southernFarms = [
  [245, 43],
  [294, 47],
  [368, 80],
];

export const grazing = [
  [263, 46, 14, 22],
  [313, 82, 32, 25],
  [389, 82, 30, 22],
];
export const farmLanes = [
  ...countryLane(3.4, [245, 36.5], [245, 55]),
  ...countryLane(3, [270, 39], [270, 46]),
  ...countryLane(3.6, [294, 41], [294, 59]),
  ...countryLane(3.2, [310, 43], [310, 73], [306, 76], [302, 119]),
  ...countryLane(
    3,
    [224, 70],
    [255, 73],
    [275, 75],
    [306, 76],
    [347, 75],
    [368, 76],
    [411, 75],
    [429, 70],
  ),
  ...countryLane(3.4, [368, 76], [368, 92]),
  ...countryLane(2.6, [329, 75], [329, 82]),
  ...countryLane(2.6, [404, 75], [404, 82]),
  ...countryLane(2.8, [411, 44], [416, 65], [411, 75]),
];
export const pastureHedges = [
  [231, 75, 269, 78],
  [312, 79, 325, 79],
  [333, 79, 346, 79],
  [350, 85, 350, 112],
  [386, 85, 386, 102],
  [278.4, 50, 278.4, 68],
  [260, 47, 260, 64],
  [309, 111, 418, 110],
];
export const farmDetails: VillageSite[] = [
  ['milk', 241, 43, Math.PI],
  ['shed', 254, 43, Math.PI],
  ['bench', 288, 47, Math.PI],
  ['pump', 300, 47, Math.PI],
  ['milk', 365, 80, Math.PI],
  ['shed', 379, 81, Math.PI],
  ['garden', 350, 55, 0],
  ['garden', 366, 58, 0],
];
export const southFields = [
  ...strips([229, 79, 69, 55], [3, 2]),
  ...strips([309, 114, 114, 90], [4, 3]),
];
