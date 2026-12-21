import type { Settlement } from '../levels/scenery';
import { point, type PlacedPart } from './modular/assembly';
import { box } from './platform-primitives';
export function streetPaths(site: Settlement['workers'][number]): PlacedPart {
  return {
    id: 'house:street-paths',
    origin: point(),
    position: point(),
    angle: 0,
    shapes: site.paths.map((x) => ({
      ...box(
        x - 0.6,
        site.gate,
        0.008,
        1.2,
        site.pathEnd - site.gate,
        0.012,
        0xb4a581,
        'platformGravel',
      ),
      underlay: true,
    })),
  };
}
