import { TOWN_MEADOW_AREAS } from '../town-house-green-layout';
import { addRoadCrossingRamps } from './road-crossing-ramps';
import type { Container } from 'pixi.js';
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
import { LANDSCAPE_ROADS, ROAD_WIDTH } from '../landscape-layout';
import type { VegetationSite } from '../vegetation-layout';
import { createTerrainMesh } from './terrain-mesh';
import { terrainTextures } from './terrain-materials';
import { rasterizeTerrain } from './terrain-weights';
import type { TerrainLayout } from './terrain-weights';

export const MAP_TERRAIN_BOUNDS = {
  left: -3200,
  top: -2000,
  right: 4800,
  bottom: 3000,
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
      ...roadPaths(),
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

function roadPaths() {
  return LANDSCAPE_ROADS.map((road) => ({
    kind: 'track' as const,
    width: ROAD_WIDTH,
    points: points(road),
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

export function addMapTerrain(
  layer: Container,
  sites: VegetationSite[],
  network: Network,
  scenery: boolean,
) {
  const layout = mapTerrainLayout(sites, network, scenery),
    textures = terrainTextures(),
    heightAt = (p: Point) => plateauHeight(network, p);
  layer.addChild(createTerrainMesh(rasterizeTerrain(layout), textures));
  for (const bounds of [
    ...yardDetails(mapYards(network)),
    ...pathDetails(accessPaths(network)),
    ...(scenery ? [settlementDetail()] : []),
  ])
    layer.addChild(
      createReliefMesh(
        rasterizeTerrain({ ...layout, bounds, metersPerPixel: 0.5, blur: 2 }),
        textures,
        heightAt,
        DETAIL_FADE,
      ),
    );
  addRoadCrossingRamps(layer, network, layout, textures);
  layer.addChild(createRiver(textures));
}
