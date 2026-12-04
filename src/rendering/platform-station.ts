import { PLATFORM_Y } from '../simulation/world-platform-loop';
import { sample } from '../simulation/geometry';
import type { Network } from '../shared/types';
import { point } from './modular/assembly';
import type { PlatformKind, PlatformPlacement } from './platform-model';

export function stationPlatform(network?: Network): PlatformPlacement[] {
  const [west, east] = platformLimits(network);
  const count = Math.floor((east - west - 8) / 10);
  const center = (west + east) / 2,
    start = center - count * 5;
  const y = PLATFORM_Y;
  return [
    ...Array.from({ length: count }, (_, i) =>
      placement(
        i === 0 || i === count - 1 ? 'gravel-access' : 'gravel',
        start + 5 + i * 10,
        y,
      ),
    ),
    placement('ramp', start - 2, y),
    placement('ramp', start + count * 10 + 2, y, 0, Math.PI),
    placement('crossing', start + 5, 350),
    placement('crossing', start + 5, 358),
    placement('crossing', start + count * 10 - 5, 350),
    placement('crossing', start + count * 10 - 5, 358),
    placement('bench', center - 25, y - 0.8, 0.38),
    placement('bench', center + 25, y - 0.8, 0.38),
    placement('hut', center + 5, y - 0.3, 0.38),
    ...[-35, -15, 15, 35].map((dx) =>
      placement('lamp', center + dx, y - 0.9, 0.38),
    ),
  ];
}
function platformLimits(network?: Network) {
  const points = network?.stopMarkers
    .filter((m) => m.board && m.kind === 'stop' && m.position.edgeId === 'g1')
    .map((m) => sample(network.edges.g1.geometry, m.position.distance).x)
    .sort((a, b) => a - b);
  return points?.length === 2 ? points : [560, 660];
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
