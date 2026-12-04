import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface } from './platform-primitives';
import { buildingRoofHeight } from './building-roof-layout';
import type { BuildingRoofProfile } from './building-roof-layout';
type Site = {
  id: string;
  x: number;
  y: number;
  top: number;
  cx: number;
  cy: number;
  roof: BuildingRoofProfile;
};
const SITES: Site[] = [
  {
    id: 'workshop',
    x: -3.1,
    y: -16.1,
    top: 8.5,
    cx: -6,
    cy: -15,
    roof: {
      halfLength: 6.3,
      halfDepth: 3.3,
      eave: 4.2,
      rise: 1.5,
      hip: false,
      yaw: 0,
    },
  },
  {
    id: 'crusher',
    x: -18.3,
    y: -13.2,
    top: 12.2,
    cx: -17,
    cy: -12,
    roof: {
      halfLength: 4.3,
      halfDepth: 3.8,
      eave: 8,
      rise: 1.8,
      hip: false,
      yaw: 0,
    },
  },
];
export function quarryPlantChimneys(): Part[] {
  return SITES.flatMap(chimney);
}
function chimney(s: Site): Part[] {
  const base = {
    parent: 'quarry',
    origin: point(s.x, s.y),
    anchors: { outlet: point(0, 0, s.top) },
  };
  return [
    {
      ...base,
      id: `quarry:plant:${s.id}:chimney-base`,
      shapes: [
        box(
          -0.4,
          -0.4,
          0,
          0.8,
          0.8,
          s.roof.eave + s.roof.rise,
          0x705349,
          'quarryChimney',
        ),
      ],
    },
    { ...base, id: `quarry:plant:${s.id}:chimney-top`, shapes: chimneyTop(s) },
  ];
}
function chimneyTop(s: Site) {
  const corners = [
    [-0.4, -0.4],
    [0.4, -0.4],
    [0.4, 0.4],
    [-0.4, 0.4],
  ];
  const bottom = (x: number, y: number) =>
    point(
      x,
      y,
      buildingRoofHeight(s.roof, s.x + x - s.cx, s.y + y - s.cy) + 0.015,
    );
  return [
    ...corners.map(([x, y], i) => {
      const [nx, ny] = corners[(i + 1) % 4];
      return surface(
        [
          bottom(x, y),
          bottom(nx, ny),
          point(nx, ny, s.top),
          point(x, y, s.top),
        ],
        0x705349,
        'quarryChimney',
      );
    }),
    ...mouth(s.top),
  ];
}

function mouth(top: number) {
  return [
    box(-0.45, -0.45, top - 0.16, 0.9, 0.9, 0.16, 0x705349, 'quarryChimney'),
    box(-0.25, -0.25, top + 0.005, 0.5, 0.5, 0.012, 0x242720),
  ];
}
