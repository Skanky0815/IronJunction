import { t14Signs } from './t14-model';
import { T15_DROP, T91_DROP, T7_LOWER, T7_CAB } from '../shared/t11-geometry';
import { isT13 } from '../shared/t13-layout';
import { unionPlates } from './t13-model';
import { t9Signs } from './t9-wuerttemberg';
import { cityLayouts, type CityVariant } from './t11-layout';
import { attachWorkshop, fixedBoilerPart } from './workshop-animation';
import { isT11MovingPart } from './t11-moving-parts';
import { gpuActive } from './gpu/gpu-routing';
import { addLocoPlates } from './loco-plate-lettering';
import type { Plaque } from './loco-plate-lettering';
import { attachT11Animation } from './t11-animation';
import { t3WheelPlanes } from './t3-wheel-planes';
import { Container } from './scene';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import { T11 } from './t11-spec';
import { placedT11Parts } from './t11-model';

export function createT11(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  chassis = false,
  number?: string,
  key: CityVariant = 't11',
) {
  const object = new Container({ label: 'vehicle:t11:modular-draft' }),
    parts = placedT11Parts(angle, chassis, undefined, key);
  const gpu = gpuActive() && !side;
  const body = coachLayer(
    gpu
      ? parts.filter((p) => fixedBoilerPart(p) && !isT11MovingPart(p))
      : parts,
    { ...materials, locomotivePaint: materials.iron },
    side,
    t3WheelPlanes(parts),
  );
  object.addChild(body);
  if (gpu) attachWorkshop(object, parts, materials);
  attachT11Animation(object, body, parts, materials, angle, side, chassis, key);
  const serial = number ?? cityLayouts[key].number;
  if (!chassis)
    addLocoPlates(object, cityPlates(key, serial), serial, { angle, side });
  return object;
}

function cabSigns(x: number, y: number, centre: number): Plaque[] {
  return [
    ['emblem', x, y, centre + 0.17],
    ['cab', x, y, centre - 0.17],
  ];
}
export const T11_PLAQUES: Plaque[] = [
  ['front', -0.6, 1.3, (T11.tankBottomZ + T11.tankTopZ) / 2],
  ...cabSigns(T11.cabFront - 0.52, 1.3, (T11.cabFloorZ + 2.67) / 2),
];
const colognePlates: Plaque[] = [
  [
    'front',
    -1.05,
    1.315,
    2.29 - T91_DROP,
    { text: '', serial: true, height: 0.17 },
  ],
  ...cabSigns(-2.55, 1.315, 2.03 - T91_DROP),
];
const berlinPlates: Plaque[] = [
  ['front', 3.21, 0.645, 2.54, { text: '', serial: true, height: 0.155 }],
  ...cabSigns(-2.75, 1.3, 1.96),
];
const wittfeldPlates: Plaque[] = [
  ['front', 4.26, 0.74, 2.52, { text: '', serial: true, height: 0.18 }],
  ...cabSigns(-3.52, 1.3, 2.13),
];
const wannseePlates: Plaque[] = [
  ['front', 0.86, 1.27, 2.16, { text: '', serial: true, height: 0.155 }],
  ...cabSigns(-2.66, 1.3, 1.96),
];
const hagansPlates: Plaque[] = [
  [
    'front',
    3.99,
    0.75,
    2.59 - T15_DROP,
    { text: '', serial: true, height: 0.185 },
  ],
  ['emblem', -3.13, 1.28, 2.12 - T15_DROP],
  ['cab', -3.13, 1.28, 1.84 - T15_DROP, { text: 'T 15', height: 0.13 }],
];
const erfurtPlates: Plaque[] = [
  ['front', 4.28, 0.898, 2.77, { text: '', serial: true, height: 0.2 }],
  ['emblem', -3.24, 1.28, 2.19],
  ['cab', -3.24, 1.28, 1.91, { text: 'T 16', height: 0.13 }],
];
const borsigPlates: Plaque[] = [
  [
    'front',
    6.01,
    0,
    2.7,
    {
      text: '',
      serial: true,
      height: 0.155,
      paint: T11.brass,
      facingFront: true,
    },
  ],
  [
    'front',
    -3.81,
    1.345,
    2.5,
    { text: '', serial: true, height: 0.185, paint: T11.brass },
  ],
  ['emblem', -3.81, 1.345, 2.12],
  ['cab', -4.25, 1.345, 1.77],
  ['front', -6.946, 0, 3.01, 'rear'],
];
const localPlates: Partial<Record<CityVariant, Plaque[]>> = {
  t16el: [erfurtPlates[0], ['imperial', -3.24, 1.28, 2.19], erfurtPlates[2]],
  t12el: [
    ['front', -1.11, 1.26, 2.25, { text: '', serial: true, height: 0.17 }],
    ['imperial', -3.02, 1.3, 2.3],
    ['cab', -3.02, 1.3, 1.98, { text: 'T 12', height: 0.125 }],
  ],
  t9el: [
    ['front', 0.55, 1.26, 2.37, { text: '', serial: true, height: 0.17 }],
    ['imperial', -2.44, 1.3, 2.18],
    ['cab', -2.44, 1.3, 1.9, { text: 'T 9.3', height: 0.125 }],
  ],
  t4m: [
    ['front', 3.14, 0.912, 2.64, { text: '', serial: true, height: 0.18 }],
    ['cab', -1.81, 1.305, 1.92, { text: 'M.F.F.E.', height: 0.09 }],
    ['cab', -2.53, 1.305, 1.92, { text: 'T 4', height: 0.091 }],
  ],
  sivt: [
    ['front', 3.13, 0.69, 2.426, { text: '', serial: true, height: 0.16 }],
    ['cab', -2.99, 1.334, 2.17, { text: 'K.Sächs.Sts.E.B.', height: 0.093 }],
    ['cab', -2.99, 1.334, 1.924, { text: 'IV T', height: 0.117 }],
  ],
  svt: [
    ['front', -3.02, 1.313, 1.86, { text: '', serial: true, height: 0.15 }],
    ['cab', -3.02, 1.313, 1.67, { text: 'V T', height: 0.09 }],
    ['front', 0.53, 1.313, 1.866, { text: 'BERGGEIST', height: 0.115 }],
  ],
  xiht: [
    ['front', -1.11, 1.322, 2.235, { text: '', serial: true, height: 0.18 }],
    ['cab', -3.11, 1.283, 2.17, { text: 'XI HT', height: 0.12 }],
    [
      'front',
      -1.11,
      1.322,
      1.91,
      { text: 'K.Sächs.Sts.E.B.', height: 0.085, paint: T11.brass },
    ],
  ],
  t43: [
    ['front', 3.08, 0.706, 2.29, { text: '', serial: true, height: 0.155 }],
    ['emblem', -2.26, 1.385, 1.93, 0.086],
    ['cab', -2.26, 1.385, 1.635, 0.086],
  ],
  t42: [
    ['front', 3.182, 0.706, 2.23, { text: '', serial: true, height: 0.155 }],
    ['tender', -0.69, 1.386, 1.86, { text: 'HENSCHEL', height: 0.083 }],
    ['emblem', -2.36, 1.385, 1.91, 0.086],
    ['cab', -2.36, 1.385, 1.61, 0.086],
  ],
  t41: [
    ['front', 0.43, 1.385, 2.04, { text: '', serial: true, height: 0.155 }],
    ['emblem', -2.17, 1.385, 1.958],
    ['cab', -2.17, 1.385, 1.62],
  ],
  t2: [
    ['front', 2.93, 0.734, 2.083, { text: '', serial: true, height: 0.14 }],
    ['emblem', -1.98, 1.245, 1.74],
    ['cab', -0.85, 1.245, 1.74],
  ],
  t1: [
    ['front', 2.43, 0.713, 2.015, { text: '', serial: true, height: 0.14 }],
    ['emblem', -1.735, 1.205, 1.69],
    ['cab', -0.956, 1.205, 1.69],
  ],
  t0: [
    ['front', 1.64, 0.473, 2.095, { text: '', serial: true, height: 0.145 }],
    ['emblem', -1.405, 1.215, 1.732],
    ['cab', -0.801, 1.215, 1.73],
  ],
};
export function cityPlates(key: CityVariant, number?: string): Plaque[] {
  if (key === 'svt' && number && number.split(' · ').pop() !== '616')
    return localPlates.svt!.slice(0, 2);
  return standardCityPlates(key);
}
function standardCityPlates(key: CityVariant): Plaque[] {
  if (localPlates[key]) return localPlates[key];
  if (key === 't20') return borsigPlates;
  if (key === 't16') return erfurtPlates;
  if (key === 't15') return hagansPlates;
  if (key === 't141') return t14Signs(false, true);
  if (key === 't14' || key === 't14el') return t14Signs(key === 't14el');
  if (isT13(key)) return unionPlates(key);
  if (key === 't10')
    return [
      ['front', -1.11, 1.29, 2.33, { text: '', serial: true, height: 0.19 }],
      ...cabSigns(-3.02, 1.28, 2.32),
    ];
  if (key === 't8')
    return [
      ['front', -1.28, 1.29, 2.14, { text: '', serial: true, height: 0.19 }],
      ...cabSigns(-2.55, 1.28, 2.11),
    ];
  if (key === 't7') return t7Plates;
  if (key === 't6') return wittfeldPlates;
  if (key === 't52') return wannseePlates;
  if (key === 't51o')
    return [
      berlinPlates[0],
      ['cab', -2.75, 1.3, 2.13, { text: 'G.O.E.', height: 0.122 }],
      ['cab', -2.75, 1.3, 1.79, { text: 'T 5.1', height: 0.12 }],
    ];
  if (key === 't51') return berlinPlates;
  return t9AndLaterPlates(key);
}

function t9AndLaterPlates(key: CityVariant): Plaque[] {
  if (key === 't91') return colognePlates;
  if (key === 't92')
    return [
      [
        'front',
        3.65,
        0.856,
        (1.56 + 2.52) / 2,
        { text: '', serial: true, height: 0.155 },
      ],
      ...cabSigns(-2.44, 1.3, (1.65 + 2.545) / 2),
    ];
  if (key === 't9w') return t9Signs;
  if (key === 't11') return T11_PLAQUES;
  if (key === 't12')
    return [
      ['front', -1.22, 1.26, (1.65 + 2.65) / 2],
      ...cabSigns((-3.28 - 2.385) / 2, 1.29, (1.65 + 2.65) / 2),
    ];
  return [
    ['front', 0.55, 1.26, (1.955 + 2.79) / 2],
    ...cabSigns(-2.44, 1.3, (1.56 + 2.78) / 2),
  ];
}

const t7Plates: Plaque[] = [
  [
    'front',
    T7_CAB.front + 0.8,
    1.28,
    2.025 - T7_LOWER,
    { text: '', serial: true, height: 0.18 },
  ],
  ...cabSigns(T7_CAB.front - 0.51, 1.28, 2.02 - T7_LOWER),
];
