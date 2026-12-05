import { box } from './platform-primitives';
import { WORKER_HOUSE as H } from './worker-house-layout';

export function workerWallTrim(width: number) {
  const count = Math.floor(width / 0.28),
    pitch = width / count;
  return [
    box(
      -width / 2 - 0.035,
      -0.02,
      H.eave - 0.14,
      width + 0.07,
      0.12,
      0.1,
      0x9d6048,
      'hutBrick',
    ),
    ...Array.from({ length: count }, (_, i) =>
      box(
        -width / 2 + i * pitch + 0.04,
        -0.015,
        H.eave - 0.27,
        0.12,
        0.075,
        0.13,
        0xa2654b,
        'hutBrick',
      ),
    ),
  ];
}
