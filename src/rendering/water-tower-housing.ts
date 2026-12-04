import { point } from './modular/assembly';
import { box, surface } from './platform-primitives';
import {
  WATER_TOWER,
  TOWER_TIMBER,
  TOWER_IRON,
  towerRing,
} from './water-tower-layout';

const BATTEN = 0x5a4734;

type Dims = [number, number, number, number, number, number];
const batten = (d: Dims) => box(...d, BATTEN, 'hutTimber');

export function towerHousingFace(width: number, window: boolean) {
  const { housingBottom: low, housingTop: high } = WATER_TOWER,
    left = -width / 2;
  return [
    box(left, -0.15, low, width, 0.15, high - low, TOWER_TIMBER, 'hutTimber'),
    ...housingBattens(width, low, high),
    ...[low, high - 0.22].map((z) =>
      batten([left - 0.02, 0, z, width + 0.04, 0.06, 0.22]),
    ),
    batten([
      left - 0.02,
      0,
      low + (high - low) * 0.55,
      width + 0.04,
      0.05,
      0.12,
    ]),
    ...(window ? housingWindow(low + 1.4) : []),
  ];
}

function housingBattens(width: number, low: number, high: number) {
  const count = Math.floor(width / 0.3);
  return Array.from({ length: count }, (_, i) => {
    const x = -width / 2 + ((i + 0.5) * width) / count - 0.03;
    return batten([x, 0, low + 0.2, 0.06, 0.035, high - low - 0.4]);
  });
}

function housingWindow(z: number) {
  return [
    box(-0.42, 0.04, z - 0.08, 0.84, 0.02, 1.16, 0x3f3a33),
    box(-0.34, 0.06, z, 0.68, 0.012, 1, 0x5d7774),
    ...[-0.36, -0.02, 0.32].map((x) =>
      box(x, 0.065, z, 0.04, 0.04, 1, 0xe7e2ce, 'stationPaint'),
    ),
    ...[0, 0.48, 0.96].map((dz) =>
      box(-0.36, 0.065, z + dz, 0.72, 0.04, 0.04, 0xe7e2ce, 'stationPaint'),
    ),
    box(-0.46, 0.04, z - 0.14, 0.92, 0.12, 0.07, BATTEN, 'hutTimber'),
  ];
}

export function towerHousingFloor() {
  const { housingApothem, housingBottom } = WATER_TOWER;
  return [
    surface(
      towerRing(housingApothem + 0.02, housingBottom - 0.01),
      BATTEN,
      'hutTimber',
    ),
    ...feedPipe(),
  ];
}

function feedPipe() {
  const { shaftApothem, housingBottom } = WATER_TOWER,
    a = (3 * Math.PI) / 4,
    x = Math.cos(a) * (shaftApothem + 0.12),
    y = Math.sin(a) * (shaftApothem + 0.12);
  const iron = (d: Dims) => box(...d, TOWER_IRON, 'platformIron');
  const foot = [
    point(x - 0.2, y - 0.2, 0.01),
    point(x + 0.2, y - 0.2, 0.01),
    point(x + 0.2, y + 0.2, 0.01),
    point(x - 0.2, y + 0.2, 0.01),
  ];
  return [
    iron([x - 0.07, y - 0.07, 0.15, 0.14, 0.14, housingBottom - 0.1]),
    ...[2, 5.5, 9].map((z) => iron([x - 0.11, y - 0.11, z, 0.22, 0.22, 0.06])),
    surface(foot, 0x5d5a52, 'platformStone'),
  ];
}
