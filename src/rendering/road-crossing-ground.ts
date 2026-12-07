import {
  crossingKeeperPosition,
  crossingWinchPosition,
} from './crossing-layout';
import type { Network } from '../shared/types';
import type { PlacedPart } from './modular/assembly';
import { point, transform } from './modular/assembly';
import type { RoadCrossingSite } from './road-crossing-site';
import { bedHeight } from './tracks/track3d/track3d-bed-height';
import { crossingRampHeight } from './road-crossing-ramps';
import { shearPart } from './wire-drape';

export function liftCrossingPart(
  network: Network,
  site: RoadCrossingSite,
  part: PlacedPart,
): PlacedPart {
  const height = (q: { x: number; y: number }) =>
    Math.max(
      bedHeight(network, { x: site.x + q.x, y: site.y + q.y }),
      crossingRampHeight(
        transform(point(q.x, q.y), point(), -site.angle),
        site.width,
      ),
    );
  if (part.id === 'crossing:wires' || part.id.startsWith('underpass:'))
    return shearPart(part, height);
  return {
    ...part,
    position: {
      ...part.position,
      z: part.position.z + height(foundationPosition(part, site)),
    },
  };
}

function foundationPosition(part: PlacedPart, site: RoadCrossingSite) {
  const anchor = part.id.startsWith('keeper')
    ? crossingKeeperPosition(site.width)
    : part.id.startsWith('winch')
      ? crossingWinchPosition(site.width)
      : null;
  return anchor ? transform(anchor, point(), site.angle) : part.position;
}
