import { bulkCargo, stackedLogs } from './cargo-loads';
import {
  flatWagonPart as part,
  type FlatWagonLoad,
  type FlatWagonSpec,
} from './flat-wagon-spec';
import { box } from './platform-primitives';

export function bay310Cargo(s: FlatWagonSpec, load: FlatWagonLoad) {
  if (typeof load === 'string' || load.bulk === 'covered' || load.fill <= 0)
    return [];
  const { bulk, fill } = load;
  const floor = s.floor + 0.002;
  if (bulk === 'bricks' || bulk === 'tiles')
    return [masonry(bulk, fill, floor)];
  const bed = {
    halfLength: 3.445,
    halfWidth: 1.185,
    floor,
    heapBase: heapBase(bulk, s.variant === 'bay310-high'),
    clamp: { x: 3.435, y: 1.17 },
  };
  if (bulk === 'timber') return stackedLogs(bed, fill, part);
  return bulkCargo(bed, bulk, fill, part);
}
function heapBase(load: string, high: boolean) {
  if (load === 'beets' || load === 'pulp') return high ? 2.19 : 1.95;
  if (load === 'coal') return 1.98;
  return 1.58;
}
const masonryColors = {
  tiles: [0x984f35, 0x8e482f, 0x9c553d],
  bricks: [0xad6848, 0xb36a45, 0xa45b3e],
};
function masonry(load: 'bricks' | 'tiles', fill: number, floor: number) {
  return part('cargo:' + load, masonryShapes(load, fill, floor));
}
export function masonryShapes(
  load: 'bricks' | 'tiles',
  fill: number,
  floor: number,
) {
  const tiles = load === 'tiles',
    step = tiles ? 0.235 : 0.082,
    h = step * Math.ceil(fill * (tiles ? 4 : 12));
  const colors = masonryColors[load];
  return Array.from({ length: 6 }, (_, i) => {
    const x = (i - 3) * 1.07 + 0.02;
    return [
      ...masonryRow(x, floor, h, i, tiles, colors),
      ...[0.17, 0.83].flatMap((a) => [
        box(x + a, -1.12, floor + h + 0.002, 0.034, 2.24, 0.012, 0x423e32),
        ...[-1.12, 1.11].map((y) =>
          box(x + a, y, floor, 0.034, 0.01, h + 0.002, 0x423e32),
        ),
      ]),
    ];
  }).flat();
}
function masonryRow(
  x: number,
  floor: number,
  h: number,
  i: number,
  tiles: boolean,
  colors: number[],
) {
  return [-1, 0, 1].flatMap((j) => {
    const y = j * 0.75 - 0.355,
      n = tiles ? 10 : 4;
    return [
      box(x, y, floor, 1.03, 0.71, h - 0.052, colors[(i + j + 3) % 3]),
      ...Array.from({ length: n }, (_, k) =>
        box(
          x + (k * 1.03) / n,
          y,
          floor + h - 0.052,
          1.03 / n - 0.009,
          0.71,
          0.052,
          colors[(i + k + j + 3) % 3],
        ),
      ),
      ...(tiles ? [] : joints(x, y, floor + h)),
    ];
  });
}
function joints(x: number, y: number, z: number) {
  return [0.175, 0.35, 0.525].map((a) =>
    box(x, y + a, z, 1.029, 0.009, 0.002, 0x713b29),
  );
}
