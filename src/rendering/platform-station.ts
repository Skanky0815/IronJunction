import {
  PLATFORM_BOARD_X,
  PLATFORM_Y,
} from '../simulation/world-platform-loop';
import { sample } from '../simulation/geometry';
import type { Network, PlatformStrip } from '../shared/types';
import { point } from './modular/assembly';
import type { PlatformKind, PlatformPlacement } from './platform-model';

const RECEPTION_CROSSING_X = 570;

export function stationPlatform(network?: Network): PlatformPlacement[] {
  const strips = network?.stations?.flatMap((st) => st.platforms ?? []) ?? [];
  if (strips.length) return strips.flatMap(stripPlatform);
  const [west, east] = platformLimits(network);
  const count = Math.floor((east - west - 8) / 10);
  const center = (west + east) / 2,
    start = center - count * 5;
  const y = PLATFORM_Y;
  return [
    ...Array.from({ length: count }, (_, i) =>
      platformSegment(start + 5 + i * 10, y),
    ),
    placement('ramp', start - 2, y),
    placement('ramp', start + count * 10 + 2, y, 0, Math.PI),
    placement('crossing', RECEPTION_CROSSING_X, 350),
    placement('bench', center - 25, y - 0.8, 0.38),
    placement('bench', center + 25, y - 0.8, 0.38),
    placement('hut', center + 5, y - 0.3, 0.38),
    ...[-35, -15, 15, 35].map((dx) =>
      placement('lamp', center + dx, y - 0.9, 0.38),
    ),
  ];
}
function stripPlatform(strip: PlatformStrip): PlatformPlacement[] {
  const count = Math.floor((strip.east - strip.west - 8) / 10);
  const start = (strip.west + strip.east) / 2 - count * 5,
    y = strip.y;
  const furniture = Array.from(
    { length: Math.floor(count / 4) },
    (_, i) => start + 20 + i * 40,
  );
  return [
    ...Array.from({ length: count }, (_, i) =>
      placement('paved', start + 5 + i * 10, y),
    ),
    placement('ramp', start - 2, y),
    placement('ramp', start + count * 10 + 2, y, 0, Math.PI),
    ...furniture.map((x) => placement('lamp', x, y, 0.38)),
    ...furniture.map((x) => placement('bench', x + 8, y, 0.38)),
  ];
}

function platformSegment(x: number, y: number) {
  const access = Math.abs(x - RECEPTION_CROSSING_X) < 0.001;
  return placement(access ? 'gravel-access' : 'gravel', x, y);
}

function platformLimits(network?: Network) {
  const points = network?.stopMarkers
    .filter(
      (m) => m.platform && m.kind === 'stop' && m.position.edgeId === 'g1',
    )
    .map((m) => sample(network.edges.g1.geometry, m.position.distance).x)
    .sort((a, b) => a - b);
  return points?.length === 2
    ? points
    : [PLATFORM_BOARD_X.west, PLATFORM_BOARD_X.east];
}
function placement(
  kind: PlatformKind,
  x: number,
  y: number,
  z = 0,
  angle = 0,
): PlatformPlacement {
  return { kind, origin: point(x, y, z), angle };
}
