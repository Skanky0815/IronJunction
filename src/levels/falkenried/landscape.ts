import { lowlandProfile, type Terrain, type River } from '../terrain';
import { straightRoad, type Road } from '../roads';
export const ROAD_WIDTH = 12;
export const FIELD_AREAS = [
  { left: 0, top: 30, right: 420, bottom: 220 },
  { left: -20, top: 620, right: 470, bottom: 900 },
  { left: 820, top: 635, right: 1510, bottom: 900 },
];
export const TOWN_AREA = { left: 430, top: 35, right: 690, bottom: 205 };
export const routes: Road[] = [
  straightRoad(
    [-30, 250, 180, 250, 280, 225, 520, 225, 810, 225, 960, 270, 1440, 270],
    ROAD_WIDTH,
  ),
  {
    ...straightRoad([1160, 270, 1160, 590, 1800, 590], ROAD_WIDTH),
    crossings: [{ segment: 0, tracks: ['de'] }],
  },
  straightRoad([1260, 270, 1260, 160], ROAD_WIDTH),
];
export const LANDSCAPE_ROADS = routes.map(({ points }) =>
  points.flatMap(({ x, y }) => [x, y]),
);
export const LANDSCAPE_RIVER = [
  [690, -900, 690, -650, 690, -300, 690, -80],
  [690, -80, 700, 80, 900, 60, 870, 150],
  [870, 150, 850, 200, 940, 230, 1060, 210],
  [1060, 210, 1270, 160, 1390, -20, 1600, 20],
  [1600, 20, 1960, 60, 2200, -120, 2900, -80],
];

export const river: River = { ...lowlandProfile, curves: LANDSCAPE_RIVER };
export const terrain: Terrain = {
  raster: {
    bounds: { left: -3020, top: -650, right: 4681, bottom: 1291 },
    metersPerPixel: 3,
    blur: 1,
  },
  rivers: [river],
};
