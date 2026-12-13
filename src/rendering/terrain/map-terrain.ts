import { pitTerrain } from '../slag-pit-site';
import { timed, recordDuration } from '../build-profile';
import { TOWN_MEADOW_AREAS } from '../town-house-green-layout';
import { addRoadCrossingRamps } from './road-crossing-ramps';
import type { Container } from '../scene';
import type { Network, Point } from '../../shared/types';
import { mapYards, pathDetails, yardDetails } from './map-yards';
import { accessPaths } from './access-paths';
import { createReliefMesh } from './terrain-relief';
import { createRiver } from './river-mesh';
import {
  SCHOOL_AREA,
  SETTLEMENT_AREA,
  settlementStreets,
} from '../settlement-layout';
import { plateauHeight } from './yard-plateaus';
import { landscapeRoadPaths } from '../landscape-layout';
import type { VegetationSite } from '../vegetation-layout';
import { createTerrainMesh } from './terrain-mesh';
import { terrainTextures } from './terrain-materials';
import { prepareRasters } from './prepare-rasters';
import type { TerrainRasters } from './terrain-raster';
import type { TerrainLayout } from './terrain-weights';

export const MAP_TERRAIN_BOUNDS = {
  left: -3020,
  top: -650,
  right: 4681,
  bottom: 1291,
};
const FLOOR_RADIUS = 13.5;
const DETAIL_FADE = 8;
const FIELDS = [
  [15, 55, 390, 35, 410, 195, 32, 220],
  [50, 630, 400, 630, 455, 865, 0, 865],
  [880, 640, 1380, 670, 1500, 880, 820, 880],
];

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

const settlementAreas = () =>
  settlementStreets().map((outline) => ({ kind: 'track' as const, outline }));

export function mapTerrainLayout(
  sites: VegetationSite[],
  network: Network,
  scenery = sites.length > 0,
): TerrainLayout {
  const yards = mapYards(network);
  return {
    bounds: MAP_TERRAIN_BOUNDS,
    metersPerPixel: 3,
    blur: 1,
    areas: [
      ...FIELDS.map((f) => ({ kind: 'field' as const, outline: points(f) })),
      ...yards.areas,
      ...(scenery ? [...settlementAreas(), ...TOWN_MEADOW_AREAS] : []),
    ],
    spots: [...woodlandSpots(sites), ...yards.spots],
    paths: [
      ...landscapeRoadPaths(),
      ...accessPaths(network).map((p) => ({ kind: 'track' as const, ...p })),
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

function settlementDetail() {
  const a = SETTLEMENT_AREA;
  return {
    left: a.left - 10,
    top: SCHOOL_AREA.top - 6,
    right: a.right + 10,
    bottom:
      Math.max(
        a.bottom,
        ...TOWN_MEADOW_AREAS.flatMap((area) => area.outline.map((p) => p.y)),
      ) + 4,
  };
}

export async function prepareTerrain(
  sites: VegetationSite[],
  network: Network,
  scenery: boolean,
) {
  const layout = timed('t:layout', () =>
    mapTerrainLayout(sites, network, scenery),
  );
  const details = timed('t:detailBounds', () => [
    ...yardDetails(mapYards(network)),
    ...pathDetails(accessPaths(network)),
    ...(scenery ? [settlementDetail()] : []),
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
  layer.addChild(timed('t:river', () => createRiver(textures)));
}
