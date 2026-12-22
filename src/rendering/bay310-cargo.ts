import { bulkCargo, stackedLogs } from './cargo-loads';
import {
  flatWagonPart as part,
  type FlatWagonLoad,
  type FlatWagonSpec,
} from './flat-wagon-spec';
import { box } from './platform-primitives';

export function bay310Cargo(s: FlatWagonSpec, load: FlatWagonLoad) {
  if (typeof load === 'string' || load.fill <= 0) return [];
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
  const tiles = load === 'tiles';
  const count = Math.ceil((tiles ? 3 : 7) * fill);
  const colors = masonryColors[load];
  return part(
    'cargo:' + load,
    Array.from({ length: 6 }, (_, i) =>
      Array.from({ length: 3 }, (_, j) => {
        const x = (i - 3) * 1.09 + 0.024,
          y = (j - 1.5) * 0.75 + 0.019;
        const h = (tiles ? 0.235 : 0.082) * count;
        const n = tiles ? 10 : 4;
        return [
          box(x, y, floor, 1.04, 0.71, h - 0.045, colors[(i + j) % 3]),
          ...Array.from({ length: n }, (_, k) =>
            box(
              x + (k * 1.04) / n,
              y,
              floor + h - 0.045,
              1.04 / n - 0.007,
              0.71,
              0.045,
              colors[(i + j + k) % 3],
            ),
          ),
        ];
      }).flat(),
    ).flat(),
  );
}
