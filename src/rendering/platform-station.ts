import {
  PLATFORM_BOARD_X,
  PLATFORM_Y,
} from '../simulation/world-platform-loop';
import { sample } from '../simulation/geometry';
import type { Network } from '../shared/types';
import { point } from './modular/assembly';
import type { PlatformKind, PlatformPlacement } from './platform-model';

const RECEPTION_CROSSING_X = 570;

function kleinwaldePlatform() {
  return [
    ...Array.from({ length: 7 }, (_, i) =>
      placement('gravel', 240 + 10 * i, -3.8),
    ),
    placement('ramp', 233, -3.8),
    placement('ramp', 307, -3.8, 0, Math.PI),
    ...[245, 295].map((x) => placement('lamp', x, -4.8, 0.38)),
    ...[255, 285].map((x) => placement('bench', x, -4.8, 0.38)),
  ];
}

export function stationPlatform(network?: Network): PlatformPlacement[] {
  if (network?.stations?.some((s) => s.id === 'kw'))
    return kleinwaldePlatform();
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
