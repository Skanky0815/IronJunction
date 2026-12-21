import type { Container } from '../scene';
import type { Network, Point } from '../../shared/types';
import { roadCrossings } from '../road-crossing-site';
import {
  CROSSING_HALF_SPAN,
  CROSSING_RAMP_RUN,
  CROSSING_SHOULDER,
  crossingRampHeight,
} from '../road-crossing-ramps';
import { createReliefMesh } from './terrain-relief';
import { rasterizeTerrain } from './terrain-weights';
import type { TerrainLayout } from './terrain-weights';
import type { TerrainTextures } from './terrain-materials';
import { plateauHeight } from './yard-plateaus';
import { point, transform } from '../modular/assembly';
import type { RoadCrossingSite } from '../road-crossing-site';

export function addRoadCrossingRamps(
  layer: Container,
  network: Network,
  layout: TerrainLayout,
  textures: TerrainTextures,
) {
  for (const { site, paving } of roadCrossings(network))
    if (!paving) addRamps(layer, network, layout, textures, site);
}
function addRamps(
  layer: Container,
  network: Network,
  layout: TerrainLayout,
  textures: TerrainTextures,
  site: RoadCrossingSite,
) {
  const height = (p: Point) =>
    Math.max(
      plateauHeight(network, p),
      crossingRampHeight(localPoint(site, p), site.width),
    );
  for (const side of [-1, 1]) {
    const weights = rasterizeTerrain({
      ...layout,
      bounds: rampBounds(site, side),
      metersPerPixel: 0.5,
      blur: 2,
    });
    const mesh = createReliefMesh(weights, textures, height, 0);
    mesh.label = `road-crossing-ramp:${side}`;
    layer.addChild(mesh);
  }
}

function localPoint(site: RoadCrossingSite, p: Point) {
  return transform(point(p.x - site.x, p.y - site.y), point(), -site.angle);
}

function rampBounds(site: RoadCrossingSite, side: number) {
  const half = site.width / 2 + 0.4 + CROSSING_SHOULDER;
  const corners = [-half, half].flatMap((x) =>
    [CROSSING_HALF_SPAN, CROSSING_HALF_SPAN + CROSSING_RAMP_RUN].map((y) =>
      transform(point(x, side * y), point(site.x, site.y), site.angle),
    ),
  );
  return {
    left: Math.min(...corners.map((p) => p.x)),
    right: Math.max(...corners.map((p) => p.x)),
    top: Math.min(...corners.map((p) => p.y)),
    bottom: Math.max(...corners.map((p) => p.y)),
  };
}
