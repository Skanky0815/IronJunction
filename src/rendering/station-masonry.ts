import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box } from './platform-primitives';
import { STATION_MODULES } from './station-model';
import type { StationModule } from './station-model';

export function stationMasonry(m: StationModule): Part[] {
  const d = STATION_MODULES[m.kind],
    w = d.width,
    depth = d.depth,
    height = d.floors * 3;
  return [
    {
      id: `${m.id}:wall`,
      parent: m.id,
      origin: point(),
      shapes: [
        box(-w / 2, -depth / 2, 0, w, depth, 0.38, 0xbda071, 'stationPaint'),
        box(-w / 2, -depth / 2, 0.38, w, depth, height, 0xa2654b, 'hutBrick'),
        ...pilasters(w, depth, height),
        ...(['hall', 'tower'].includes(m.kind) ? stationSteps(depth) : []),
      ],
    },
  ];
}

function pilasters(w: number, depth: number, height: number) {
  return [-1, 1].flatMap((side) =>
    [-w / 2, w / 2 - 0.22].map((x) =>
      box(
        x,
        side > 0 ? depth / 2 - 0.04 : -depth / 2 - 0.08,
        0.38,
        0.22,
        0.12,
        height,
        0xa2654b,
        'hutBrick',
      ),
    ),
  );
}

function stationSteps(depth: number) {
  return [-1, 1].map((side) =>
    box(
      -0.95,
      side > 0 ? depth / 2 : -depth / 2 - 0.6,
      0,
      1.9,
      0.6,
      0.2,
      0xbbaa7f,
      'stationPaint',
    ),
  );
}
