export const ROAD_WIDTH = 12;
export const FIELD_AREAS = [
  { left: 0, top: 30, right: 420, bottom: 220 },
  { left: -20, top: 620, right: 470, bottom: 900 },
  { left: 820, top: 635, right: 1510, bottom: 900 },
];
export const TOWN_AREA = { left: 430, top: 35, right: 690, bottom: 205 };
export const LANDSCAPE_ROADS = [
  [-30, 250, 180, 250, 280, 225, 520, 225, 810, 225, 960, 270, 1440, 270],
  [1160, 270, 1160, 590, 1800, 590],
  [1260, 270, 1260, 160],
];
export const landscapeRoadPaths = () =>
  LANDSCAPE_ROADS.map((road) => ({
    kind: 'track' as const,
    width: ROAD_WIDTH,
    points: Array.from({ length: road.length / 2 }, (_, i) => ({
      x: road[i * 2],
      y: road[i * 2 + 1],
    })),
  }));
export const LANDSCAPE_RIVER = [
  [690, -900, 690, -650, 690, -300, 690, -80],
  [690, -80, 700, 80, 900, 60, 870, 150],
  [870, 150, 850, 200, 940, 230, 1060, 210],
  [1060, 210, 1270, 160, 1390, -20, 1600, 20],
  [1600, 20, 1960, 60, 2200, -120, 2900, -80],
];
