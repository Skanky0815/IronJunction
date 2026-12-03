import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { surface } from './platform-primitives';

const TRACKS = [-18, -13, -8, 0];
const RAIL_OFFSET = 1.435 / 2;
const CLEARANCE = 0.095;

export function crossingPart(): Part {
  return {
    id: 'crossing',
    origin: point(),
    yaw: Math.PI / 2,
    anchors: {
      platform: point(-3.65, 0, 0.06),
      north: point(-20.2, 0, 0.06),
      south: point(2.2, 0, 0.06),
    },
    shapes: crossingSpans().flatMap(([start, end]) =>
      Array.from({ length: 10 }, (_, i) =>
        surface(
          [
            point(start, -1 + i * 0.2, 0.06),
            point(end, -1 + i * 0.2, 0.06),
            point(end, -0.806 + i * 0.2, 0.06),
            point(start, -0.806 + i * 0.2, 0.06),
          ],
          0x827b6e,
          'platformWeatheredWood',
        ),
      ),
    ),
  };
}
function crossingSpans(): [number, number][] {
  const gaps = TRACKS.flatMap((y) =>
    [-RAIL_OFFSET, RAIL_OFFSET].map((r) => y + r),
  );
  const spans: [number, number][] = [];
  let start = -20.2;
  for (const rail of gaps) {
    spans.push([start, rail - CLEARANCE]);
    start = rail + CLEARANCE;
  }
  spans.push([start, 2.2]);
  return spans;
}
