import { terrainRivers } from './river-layout';

import { networkLevel } from '../../levels/catalog';
import { pitTerrain } from '../slag-pit-site';
import { timed, recordDuration } from '../build-profile';
import { addRoadCrossingRamps } from './road-crossing-ramps';
import type { Container } from '../scene';
import type { Network, Point } from '../../shared/types';
import { mapYards, pathDetails, yardDetails } from './map-yards';
import { accessPaths } from './access-paths';
import { createReliefMesh } from './terrain-relief';
import { createRiver } from './river-mesh';
import { settlementAreas } from '../town-house-green-layout';
import { plateauHeight } from './yard-plateaus';
import { roadPlan } from '../road-plan';
import type { VegetationSite } from '../vegetation-layout';
import { createTerrainMesh } from './terrain-mesh';
import { terrainTextures } from './terrain-materials';
import { prepareRasters } from './prepare-rasters';
import type { TerrainRasters } from './terrain-raster';
import type { TerrainLayout } from './terrain-weights';

export function terrainRaster(network: Network) {
  const raster = networkLevel(network)?.map.terrain.raster;
  if (!raster) throw Error('Kein Geländeraster für dieses Level definiert.');
  return raster;
}
const FLOOR_RADIUS = 13.5;
const DETAIL_FADE = 8;
const points = (flat: number[]): Point[] =>
  Array.from({ length: flat.length / 2 }, (_, i) => ({
    x: flat[i * 2],
    y: flat[i * 2 + 1],
  }));

function floorScale(site: VegetationSite) {
  if (site.kind === 'forest') return 1;
  return ['hazel', 'bramble', 'sapling'].includes(site.kind) ? 0.1 : 0.25;
}

export const woodlandFloorSites = (sites: VegetationSite[]) =>
  sites.filter((s) => s.kind === 'forest' || s.woodland);

export function mapTerrainLayout(
  sites: VegetationSite[],
  network: Network,
  scenery = sites.length > 0,
): TerrainLayout {
  const yards = mapYards(network);
  const data = networkLevel(network)?.map.scenery;
  const fields = scenery ? (data?.fields ?? []) : [];
  const roads = scenery ? terrainRoads(network) : [];
  return {
    ...terrainRaster(network),
    areas: [
      ...fields.map((f) => ({ kind: 'field' as const, outline: points(f) })),
      ...yards.areas,
      ...(scenery && data?.settlement ? settlementAreas(data.settlement) : []),
    ],
    spots: [...woodlandSpots(sites), ...yards.spots],
    paths: [
      ...[...roads, ...accessPaths(network)].map(({ points, width }) => ({
        kind: 'track' as const,
        points,
        width,
      })),
      ...yards.paths,
    ],
  };
}

function woodlandSpots(sites: VegetationSite[]) {
  return woodlandFloorSites(sites).map((s) => ({
    kind: 'forest' as const,
    x: s.x,
    y: s.y,
    radius: FLOOR_RADIUS * s.scale * floorScale(s),
  }));
}

export async function prepareTerrain(
  sites: VegetationSite[],
  network: Network,
  scenery: boolean,
) {
  const layout = timed('t:layout', () =>
    mapTerrainLayout(sites, network, scenery),
  );
  const detail = scenery
    ? networkLevel(network)?.map.scenery.settlement?.detail
    : undefined;
  const details = timed('t:detailBounds', () => [
    ...yardDetails(mapYards(network)),
    ...pathDetails(accessPaths(network)),
    ...(detail ? [detail] : []),
  ]);
  const rasters = await prepareRasters({ layout, details });
  return (layer: Container) => mountTerrain(layer, network, layout, rasters);
}

function mountTerrain(
  layer: Container,
  network: Network,
  layout: TerrainLayout,
  rasters: TerrainRasters,
) {
  const textures = terrainTextures(),
    heightAt = pitTerrain(network, (p: Point) => plateauHeight(network, p));
  recordDuration('t:baseRaster', rasters.baseMs);
  recordDuration('t:detailRaster', rasters.detailMs);
  layer.addChild(
    timed('t:baseMesh', () => createTerrainMesh(rasters.base, textures)),
  );
  for (const tile of rasters.tiles)
    layer.addChild(
      timed('t:detailMesh', () =>
        createReliefMesh(tile, textures, heightAt, DETAIL_FADE),
      ),
    );
  timed('t:ramps', () =>
    addRoadCrossingRamps(layer, network, layout, textures),
  );
  drawRivers(layer, network);
}
export function drawRivers(layer: Container, network: Network) {
  const courses = terrainRivers(network);
  if (!courses.length) return;
  const textures = terrainTextures();
  for (const { samples, river } of courses)
    layer.addChild(
      timed('t:river', () => createRiver(textures, samples, river)),
    );
}
function terrainRoads(n: Network) {
  return roadPlan(n).routes.filter((r) => !r.modelled);
}
