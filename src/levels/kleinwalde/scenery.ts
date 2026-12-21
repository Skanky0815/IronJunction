import { farmsteads, village, villageDrives } from './village-square';
import { outerFields, outskirts, paths } from './countryside';
import { settlement } from '../settlement';
import { type Scenery, type VillageSite, type Farmland } from '../scenery';
const sites: VillageSite[] = [
  ['farm', 137, -35, -0.05],
  ['shed', 153, -35, 0.2],
  ['pump', 147, -31, 0],
  ['croft', 202, -34, 0.04],
  ['garden', 203, -38, Math.PI],
  ['single-rear', 221, -33, -0.1],
  ['bakery', 246, -34, 0],
  ['milk', 258, -29, 0],
  ['croft', 281, -35, -0.06],
  ['shed', 292, -38, 0.28],
  ['double-rear', 308, -34, 0.04],
  ['farm', 353, -37, 0.07],
  ['shed', 340, -37, -0.1],
  ['pump', 342, -32, 0],
];

const margins = [
  [20, -54, 46, -53],
  [76, -67, 76, -77],
  [115, -65, 114, -52],
  [27, -21, 87, -16],
  [7, 15, 96, 12],
  [108, 12, 143, 12],
  [433, -11, 444, 28],
  [445, 40, 519, 43],
  [308, 72, 416, 75],
  [49, 75, 140, 75],
  [317, -72, 440, -72],
  [-84, 46, 141, 16],
  [156, 17, 223, 31],
  [235, 32, 297, 40],
  [311, 69, 412, 70],
  [46, 44, 56, 123],
  [149, 25, 160, 113],
  [229, 39, 219, 117],
  [303, 48, 291, 132],
  [422, 42, 439, 120],
  [159, -46, 215, -53],
  [238, -52, 315, -56],
  [157, -105, 151, -54],
  [232, -130, 239, -62],
  [317, -113, 315, -62],
  [329, -69, 435, -70],
  [425, 5, 439, 27],
  [-76, -71, 21, -36],
];

const driveWidths: Partial<Record<VillageSite[0], number>> = {
  farm: 14,
  croft: 6,
  bakery: 6,
  'double-rear': 6,
  'single-rear': 6,
};
const farmland: Farmland = {
  drives: [
    ...paths,
    ...villageDrives,
    [[143, -40, 146, -40, 146, -74, 143, -74], 0.014],
    [[126, -74, 144, -74, 144, -71, 126, -71], 0.013],
    ...sites.flatMap(([variant, x, y]): Farmland['drives'] => {
      const half = driveWidths[variant];
      if (!half) return [];
      return [
        [
          [
            x - half,
            y - 5,
            x + half,
            y - 5,
            x + half + 1,
            -27,
            x - half - 1,
            -27,
          ],
          0.01,
        ],
      ];
    }),
  ],
  fields: [
    ...outerFields,
    [-105, -118, 14, -112, 22, -42, -86, -83],
    [116, -112, 153, -105, 150, -77, 116, -78],
    [20, -118, 110, -115, 108, -106, 21, -105],
    [162, -122, 228, -135, 235, -58, 155, -50],
    [237, -135, 315, -118, 311, -62, 244, -57],
    [452, -29, 549, -46, 554, 43, 451, 33],
    [-92, 53, 43, 29, 53, 126, -78, 134],
    [154, 22, 225, 36, 215, 119, 164, 115],
    [233, 37, 298, 45, 285, 138, 223, 119],
  ],
  roads: [
    [[30, -27, 388, -27, 388, -23, 30, -23], 0.015],
    [[388, -27, 445, -19, 445, -15, 388, -23], 0.015],
    [[410, -23, 414, -22, 414, 23, 410, 22], 0.013],
    [[313, 27, 410, 22, 414, 26, 313, 31], 0.012],
    [[285, 23, 352, 25, 352, 29, 285, 32], 0.011],
    [[-17, -57, 30, -27, 30, -23, -17, -53], 0.015],
    [[264, -23, 275, -23, 275, -21, 264, -21], 0.01],
    [[261, -21, 279, -21, 279, -5, 261, -5], 0.005],
  ],
};
export const scenery: Scenery = settlement({
  views: {
    dorfplatz: { x: 69, y: -39, zoom: 19 },
    dorfkern: { x: 69, y: -59, zoom: 9 },
    obstgarten: { x: 80, y: -78, zoom: 13 },
    kirche: { x: 77, y: -43, zoom: 12 },
    dorfende: { x: 378, y: 26, zoom: 8 },
    waldkurve: { x: -475, y: 170, zoom: 7 },
    weide: { x: 132, y: -53, zoom: 11 },
  },
  farmland,
  blocks: [
    { houses: sites, ground: 0, paths: false },
    { houses: village, ground: 0.02, paths: false },
    { kind: 'farms', farms: farmsteads },
    {
      kind: 'model',
      variant: 'fountain',
      p: { x: 72, y: -34.5 },
      angle: 0,
      z: 0.018,
    },
    { houses: outskirts, ground: 0, paths: false },
    {
      kind: 'allotments',
      rows: [{ x: 359, y: -59, z: 0.016, widths: [8, 10, 9] }],
    },
    { trees: { x: 84, y: -62, step: 6, count: 3, scale: 0.62, wave: 1.4 } },
    { trees: { x: 40, y: -45, step: 5, count: 3, scale: 0.66 } },
    { trees: { x: 87, y: 63, step: 5, count: 3, scale: 0.56 } },
    { trees: { x: 325, y: -42, step: 6, count: 5, scale: 0.7, wave: 2 } },
    { trees: { x: 62, y: -36, step: 1, count: 1, scale: 0.84 } },
    { trees: { x: 82, y: -32, step: 3, count: 2, scale: 0.61 } },
    { trees: { x: 59, y: -64, step: 5, count: 3, scale: 0.5, wave: 1.2 } },
    { trees: { x: 23, y: -91, step: 5, count: 4, scale: 0.5, wave: 1.5 } },
    { trees: { x: 373, y: 63, step: 9, count: 5, scale: 0.57, wave: 1.9 } },
    {
      kind: 'pastures',
      paddocks: [
        [115, -71, 25, 20],
        [101, 45, 29, 25],
        [313, 48, 30, 18],
      ],
      stacks: [
        [129, -92, 2],
        [205, 75, 3],
        [259, -79, 2],
        [396, 94, 2],
        [63, 93, 2],
      ],
    },
  ],
  woods: {
    track: 'line',
    seed: 330,
    treeSpacing: 3.35,
    length: 880,
    margins,
    row: [161, 188, 211, 233, 260, 271, 296, 329, 369],
    orchardX: [165, 175, 185, 244, 254, 264, 274, 284, 294],
    orchardY: [-44, -51],
    hedge: [108, 140, -43, 0.094],
  },
});
