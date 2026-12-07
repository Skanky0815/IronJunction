import { box } from './platform-primitives';
import type { TownOpening } from './town-house-windows';
export function openingBelt(
  width: number,
  z: number,
  height: number,
  holes: TownOpening[],
  color: number,
) {
  const gaps = holes
    .filter((o) => o.z < z + height && o.z + o.height > z)
    .map((o) => [o.x - o.width / 2 - 0.17, o.x + o.width / 2 + 0.17])
    .sort((a, b) => a[0] - b[0]);
  const intervals: number[][] = [];
  let left = -width / 2;
  for (const [low, high] of gaps) {
    if (low > left) intervals.push([left, Math.min(low, width / 2)]);
    left = Math.max(left, high);
  }
  if (left < width / 2) intervals.push([left, width / 2]);
  return intervals
    .filter(([a, b]) => b - a > 0.001)
    .map(([a, b]) =>
      box(a, 0.005, z, b - a, 0.1, height, color, 'platformStone'),
    );
}
