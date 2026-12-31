import { openCrate } from './covered-packages';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { CRATE_SIZES, freightCrate } from './luggage-crate';

const units = [
  'Ziegel',
  'Dachpfannen',
  'Konserven',
  'Leere Stückgutkisten',
  'Fleisch',
] as const;
export type RampFreight = (typeof units)[number];
export function isRampFreight(c: string): c is RampFreight {
  return units.some((k) => k === c);
}

function masonry(tiles: boolean, x: number, y: number, z: number) {
  const colors = tiles ? [0x984f35, 0x8e482f] : [0xad6848, 0xb36a45];
  const shapes = [
    box(x - 0.29, y - 0.18, z, 0.58, 0.36, 0.035, 0x956842, 'timber'),
  ];
  const count = tiles ? 4 : 2;
  for (let i = 0; i < count; i++) {
    const h = z + 0.035 + i * (tiles ? 0.038 : 0.082);
    for (const side of [-1, 1]) {
      const left = x + side * 0.13 - 0.125;
      shapes.push(
        box(left, y - 0.15, h, 0.25, 0.3, tiles ? 0.03 : 0.078, colors[i % 2]),
      );
      if (tiles)
        shapes.push(
          box(left, y - 0.15, h + 0.03, 0.034, 0.3, 0.008, colors[1]),
        );
    }
  }
  return shapes;
}

export function rampUnit(c: RampFreight, x = 0, y = 0, z = 0) {
  if (c === 'Ziegel' || c === 'Dachpfannen')
    return masonry(c === 'Dachpfannen', x, y, z);
  if (c === 'Leere Stückgutkisten') return openCrate(x - 0.365, y - 0.29, z);
  if (c === 'Fleisch')
    return [
      box(x - 0.29, y - 0.19, z, 0.58, 0.38, 0.04, 0xc0ad87, 'cargoWood'),
      ...[-0.09, 0.09].flatMap((d) => [
        tube(
          point(x - 0.18, y + d, z + 0.13),
          point(x + 0.26, y + d, z + 0.13),
          0.065,
          0xdfb699,
        ),
        tube(
          point(x - 0.25, y + d, z + 0.13),
          point(x + 0.08, y + d, z + 0.13),
          0.088,
          0x983f33,
        ),
      ]),
    ];
  return [
    ...freightCrate(x - 0.3, y - 0.225, z, CRATE_SIZES.small),
    ...[-0.23, 0.225].map((d) =>
      box(x - 0.1, y + d, z + 0.1, 0.2, 0.006, 0.16, 0xa33623),
    ),
  ];
}

export function rampStock(c: RampFreight, fill: number) {
  return Array.from({ length: Math.ceil(fill * 6) }, (_, i) =>
    rampUnit(c, ((i % 3) - 1) * 0.75, i < 3 ? -0.31 : 0.31),
  ).flat();
}
