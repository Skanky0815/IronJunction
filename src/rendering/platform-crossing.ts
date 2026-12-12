import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { ACCESS_HEIGHT } from './platform-access';
import { surface } from './platform-primitives';
import { BED_TOP, RAIL_LEVEL } from './track-style';

const TRACKS = [-18, -13, -8, 0, 8];
const RAIL_OFFSET = 1.435 / 2;
const CLEARANCE = 0.095;
const PLANK = RAIL_LEVEL - 0.015 - BED_TOP;
const NORTH_PATH = 0.12 - BED_TOP;
const SOUTH_GROUND = 0.012 - BED_TOP;
const PROFILE = [
  [-21.2, NORTH_PATH],
  [-19.15, PLANK],
  [1.5, PLANK],
  [2.12, ACCESS_HEIGHT + 0.003],
  [5.88, ACCESS_HEIGHT + 0.003],
  [6.5, PLANK],
  [10.2, PLANK],
  [13.5, SOUTH_GROUND],
] as const;

export function crossingPart(): Part {
  return {
    id: 'crossing',
    origin: point(),
    yaw: Math.PI / 2,
    anchors: {
      platform: point(4, 0, ACCESS_HEIGHT + 0.003),
      north: point(PROFILE[0][0], 0, NORTH_PATH),
      south: point(PROFILE.at(-1)![0], 0, SOUTH_GROUND),
    },
    shapes: crossingSpans().flatMap(([start, end]) =>
      Array.from({ length: 10 }, (_, i) => plank(start, end, i)),
    ),
  };
}

function height(at: number) {
  const end = PROFILE.findIndex(([x]) => x >= at);
  if (end <= 0) return PROFILE[end === 0 ? 0 : PROFILE.length - 1][1];
  const [a, z0] = PROFILE[end - 1],
    [b, z1] = PROFILE[end];
  return z0 + ((at - a) / (b - a)) * (z1 - z0);
}

function plank(start: number, end: number, i: number) {
  const left = -1 + i * 0.2,
    right = left + 0.194;
  return surface(
    [
      point(start, left, height(start)),
      point(end, left, height(end)),
      point(end, right, height(end)),
      point(start, right, height(start)),
    ],
    0x827b6e,
    'platformWeatheredWood',
  );
}

function crossingSpans(): [number, number][] {
  const cuts = [
    ...PROFILE.map(([x]) => x),
    ...TRACKS.flatMap((y) =>
      [-RAIL_OFFSET, RAIL_OFFSET].flatMap((r) =>
        [-CLEARANCE, CLEARANCE].map((c) => y + r + c),
      ),
    ),
  ].sort((a, b) => a - b);
  return cuts.slice(1).flatMap((end, i) => {
    const start = cuts[i],
      mid = (start + end) / 2;
    return TRACKS.some((y) =>
      [-RAIL_OFFSET, RAIL_OFFSET].some(
        (r) => Math.abs(mid - y - r) < CLEARANCE,
      ),
    )
      ? []
      : [[start, end]];
  });
}
