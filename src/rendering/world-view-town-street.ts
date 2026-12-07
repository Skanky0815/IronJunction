import { addLightPools, SIDEWALK } from './world-view-light-pools';
import { drawTownHouses, townMaterials } from './world-view-town-houses';
import { requestedTestLevel } from '../test-levels/requested';
import { sceneryEnabled } from './scene-mode';
import { createGpuModel } from './gpu/gpu-model';
import { assemblyFaces } from './modular/mesh';
import { placeAssembly, point } from './modular/assembly';
import { box, surface } from './platform-primitives';
import {
  townStreetSites,
  attachTownStreetMix,
} from './town-house-street-random';
import { lampPart, benchPart } from './platform-furniture';
import type { WorldContext } from './world-view-types';
import type { Camera } from './world-view-camera';
export const townStreetLevel = () => requestedTestLevel() === 'stadt-strasse';
export function drawTownStreet(ctx: WorldContext) {
  if (!townStreetLevel() || !sceneryEnabled()) return;
  const materials = townMaterials(ctx),
    sites = townStreetSites();
  const stats = drawTownHouses(ctx, sites);
  publishTownStats(ctx, stats.vertices, stats.templates, stats.houses);
  drawStreetGround(ctx, materials);
  drawStreetFurniture(ctx, materials);
  attachTownStreetMix(ctx.element);
}

function drawStreetGround(
  ctx: WorldContext,
  materials: WorldContext['artwork']['coal'],
) {
  const model = createGpuModel(materials);
  model.setFaces(
    assemblyFaces(
      placeAssembly(
        {
          id: 'street',
          parts: [
            { id: 'street', origin: point(), shapes: streetGroundShapes() },
          ],
        },
        {},
      ),
    ),
  );
  model.root.eventMode = 'none';
  ctx.layers.scenery.addChild(model.root);
}
function streetGroundShapes() {
  return [
    streetPolygon(ROAD_OUTLINE, false),
    ...SIDEWALKS.map((points) => streetPolygon(points, true)),
    box(-52, 14.3, 0.025, 57.8, 0.15, 0.12, 0x69716e, 'townPaving'),
    box(-52, 6.65, 0.025, 60.4, 0.15, 0.12, 0x69716e, 'townPaving'),
    box(8.25, -45, 0.025, 0.15, 51.8, 0.12, 0x69716e, 'townPaving'),
  ];
}
function streetPolygon(points: number[][], sidewalk: boolean) {
  return surface(
    points.map(([x, y]) => point(x, y, sidewalk ? 0.14 : 0.02)),
    sidewalk ? 0xa1a8a6 : 0x8e8d80,
    sidewalk ? 'townPaving' : 'paving',
  );
}
function addStreetLampPools(ctx: WorldContext) {
  addLightPools(
    ctx,
    FURNITURE.filter(([, , bench]) => !bench).map(([x, y]) => ({
      x: Number(x),
      y: Number(y),
      z: SIDEWALK,
    })),
  );
}

function drawStreetFurniture(
  ctx: WorldContext,
  materials: WorldContext['artwork']['coal'],
) {
  addStreetLampPools(ctx);
  for (const [x, y, bench] of FURNITURE) {
    const model = createGpuModel(materials);
    model.setFaces(
      assemblyFaces(
        placeAssembly(
          {
            id: 'street-furniture',
            parts: [
              { ...(bench ? benchPart() : lampPart(false)), parent: undefined },
            ],
          },
          {},
        ),
      ),
    );
    model.place(Number(x), Number(y), 0);
    model.root.position.set(Number(x), Number(y));

    ctx.layers.scenery.addChild(model.root);
  }
}
export function focusTownStreet(ctx: WorldContext, camera: Camera) {
  if (!townStreetLevel()) return false;
  camera.focus(
    { x: -13, y: -1 },
    Math.min(
      14,
      (ctx.element.clientWidth - 60) / 85,
      (ctx.element.clientHeight - 60) / 80,
    ),
  );
  ctx.element.dataset.testLevel = 'stadt-strasse';
  return true;
}

const ROAD_OUTLINE = [
  [-52, 6.8],
  [8.4, 6.8],
  [8.4, -45],
  [15.9, -45],
  [15.9, 14.3],
  [-52, 14.3],
];

function publishTownStats(
  ctx: WorldContext,
  vertices: number,
  templates: number,
  houses: number,
) {
  Object.assign(ctx.element.dataset, {
    townStreetVertices: String(vertices),
    townStreetTemplates: String(templates),
    townStreetHouses: String(houses),
  });
}

const SIDEWALKS = [
  [
    [-52, 4.2],
    [5.8, 4.2],
    [5.8, -45],
    [8.4, -45],
    [8.4, 6.8],
    [-52, 6.8],
  ],
  [
    [4, 4.2],
    [5.8, 2.4],
    [5.8, 4.2],
  ],
  [
    [-52, 14.3],
    [5.8, 14.3],
    [5.8, 16.9],
    [-52, 16.9],
  ],
];

const FURNITURE: [number, number, boolean][] = [
  [-27, 6.1, false],
  [-5, 6.1, false],
  [7.6, -16, false],
  [-19, 5.3, true],
  [-31, 15, false],
  [-9, 15, false],
];
