import { freightCrate, CRATE_SIZES } from './luggage-crate';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface } from './platform-primitives';

const HULL = [
  [-13, 0],
  [-10, -1.65],
  [-7, -2.35],
  [8, -2.35],
  [11, -1.7],
  [13, 0],
  [11, 1.7],
  [8, 2.35],
  [-7, 2.35],
  [-10, 1.65],
] as const;
const PLANK = 0x72604c;

function hull() {
  const rim = HULL.map(([x, y]) => point(x, y, 0.93));
  const bilge = HULL.map(([x, y]) => point(x * 0.97, y * 0.89, -0.46));
  return rim.map((a, i) => {
    const next = (i + 1) % rim.length;
    return surface([a, bilge[i], bilge[next], rim[next]], 0x494843, 'iron');
  });
}

function cargo(grain: boolean | 'crates') {
  if (grain === 'crates')
    return [-7, -5.7, -4.4, -3.1, -1.8, 1.8, 3.1, 4.4, 5.7, 6.9].flatMap((x) =>
      [-1.2, -0.38, 0.44].flatMap((y) =>
        freightCrate(x - 0.55, y, 0.94, CRATE_SIZES.large),
      ),
    );
  return [
    grain
      ? box(-8.1, -1.42, 0.94, 15.6, 2.84, 0.42, 0xc99d54)
      : box(-8.1, -1.42, 0.94, 15.6, 2.84, 0.4, 0x544d42, 'coal'),
  ];
}
function deck(grain: boolean | 'crates') {
  return [
    surface(
      HULL.map(([x, y]) => point(x, y, 0.94)),
      PLANK,
      'platformWood',
    ),
    ...cargo(grain),
    ...[-1.52, 1.4].map((y) =>
      box(-8.2, y, 0.94, 15.8, 0.12, 0.55, PLANK, 'platformWeatheredWood'),
    ),
    box(8.2, -1.07, 0.94, 2.2, 2.14, 1.5, PLANK, 'platformWeatheredWood'),
    box(8.03, -1.27, 2.44, 2.55, 2.54, 0.13, 0x5d5a50, 'roofingFelt'),
    box(8.55, -1.08, 1.76, 1.1, 0.035, 0.35, 0x484d45, 'windowGlass'),
    box(8.55, 1.06, 1.76, 1.1, 0.035, 0.35, 0x484d45, 'windowGlass'),
  ];
}

export function westhafenBargeParts(grain: boolean | 'crates' = false): Part[] {
  return [
    {
      id: 'westhafen:barge',
      origin: point(),
      shapes: [...hull(), ...deck(grain)],
    },
  ];
}
