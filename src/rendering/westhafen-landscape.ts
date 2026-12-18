import { lineScenery } from './westhafen-line';
import { fieldPaths, portFields } from './westhafen-fields';
import { drawStationGreen } from './westhafen-green';
import { MEADOW_NORTH } from './westhafen-ramps';
import { westhafenBanks, ease } from './westhafen-relief';
import { harbourBank, outerShore } from './westhafen-shore';
import { QUAY_LEVEL } from './harbour-quay-model';
import { addLightPools } from './world-view-light-pools';
import { drawAllotments } from './westhafen-allotments';
import { squareTrees } from './westhafen-square';
import {
  harbourHomes,
  stationCottages,
  districtTrees,
  districtLanes,
  gardenPlots,
  stationLanes,
  approachTrees,
} from './westhafen-neighbourhood';
import type { Point } from '../shared/types';
import type { TerrainLayout } from './terrain/terrain-weights';
import { meadow, drawHinterland } from './westhafen-meadow';
import { townSite } from './town-house-placement';
import { drawTownHouses, townMaterials } from './world-view-town-houses';
import { addStreetLamps } from './world-view-lamps';
import { createTreeModel } from './trees/tree-templates';
import { treeFoliageTexture } from './tree-study-foliage';
import { treeStudyMaterials } from './tree-study-materials';
import { placedTreeMap } from './tree-map-model';
import { createGpuModel } from './gpu/gpu-model';
import { assemblyFaces } from './modular/mesh';
import type { WorldContext } from './world-view-types';

type At = (x: number, y: number) => Point;
const species = ['birch', 'maple', 'oak', 'birch', 'beech'] as const;
export function plant(ctx: WorldContext, p: Point, i: number, z = 0, size = 1) {
  const kind = species[i % species.length],
    scale = size * [0.9, 1, 0.8, 1.1, 0.9][i % 5],
    yaw = i * 2.39;
  if (z <= 0.02) {
    ctx.layers.world.addChild(
      createTreeModel({ ...p, species: kind, scale, yaw, lod: 'full' }),
    );
    return;
  }
  const model = createGpuModel(
    { ...treeStudyMaterials(), foliage: treeFoliageTexture(kind) },
    z - 0.09,
  );
  model.setFaces(assemblyFaces(placedTreeMap(0, kind, scale, 'full')));
  model.place(p.x, p.y, yaw);
  model.root.position.set(p.x, p.y);
  ctx.layers.scenery.addChild(model.root);
}

const bankTrees = [
  [-217, 19],
  [-202, 23],
  [-189, 21],
  [-178, 27],
  [-159, 28],
  [-152, 32],
  [-141, 36],
  [-285, -19],
  [-264, -24],
  [-254, -18],
  [-229, -23],
  [-212, -29],
  [-197, -18],
  [-163, -16],
  [-146, -19],
  [-135, -14],
  [603, -38],
  [608, -30],
  [615, -18],
  [640, -14],
  [646, -18],
  [655, -26],
  [660, -22],
  [674, -32],
  [683, -27],
  [702, -29],
  [641, 24],
  [648, 29],
  [657, 28],
  [668, 24],
  [677, 25],
  [695, 33],
  [557, -59],
  [574, -61],
  [590, -59],
  [610, -69],
  [624, -65],
  [634, -73],
  [643, -70],
  [653, -68],
  [678, -63],
  [684, -68],
].map(([x, y]) => ({ x, y }));
const bankShadows: TerrainLayout['paths'] = [
  {
    kind: 'forest',
    width: 5,
    strength: 0.31,
    points: [
      { x: 643, y: 19 },
      { x: 664, y: 22 },
      { x: 712, y: 17 },
      { x: 740, y: 15 },
    ],
  },
  {
    kind: 'forest',
    width: 6,
    strength: 0.33,
    points: [
      { x: 640, y: -12 },
      { x: 653, y: -18 },
      { x: 688, y: -13 },
      { x: 726, y: -10 },
    ],
  },
];
function yardTrees() {
  const trees = [
    157, 165, 207, 213, 285, 297, 355, 361, 420, 469, 489, 518, 532, 546, 571,
    595, 637, 657, 688, 699,
  ].map((x, i) => ({ x, y: (x > 540 ? 124 : 116) + Math.sin(i * 4) * 6 }));
  for (const x of [526, 541, 675, 695, 703])
    trees.push({ x, y: 96 + Math.cos(x) * 2 });
  for (const x of [552, 559, 586, 612, 619, 646, 672, 693, 706, 716])
    trees.push({ x, y: 133 + Math.cos(x) * 6 });
  return trees;
}
export function drawYardLamps(ctx: WorldContext) {
  addStreetLamps(
    ctx,
    townMaterials(ctx),
    [177, 214, 254, 287, 323, 360, 394, 427, 467, 507, 540, 580, 620, 660].map(
      (x) => ({ x, y: 91.2 }),
    ),
  );
}

function drawOuterSlopes(
  ctx: WorldContext,
  ramps: ReturnType<typeof westhafenBanks>,
) {
  for (const [left, right] of [
    [ramps.west, ramps.left],
    [ramps.right, ramps.east],
  ]) {
    meadow(
      ctx,
      { left, right, top: MEADOW_NORTH, bottom: 205 },
      ramps.height,
      ramps.belt.trees,
      ramps.belt.paths,
      ramps.belt.areas,
      3,
      0,
      true,
    );
  }
}

export function drawBanks(ctx: WorldContext) {
  stationCottages(ctx);
  drawAllotments(ctx, plant);
  drawStationGreen(ctx, plant);
  const ramps = westhafenBanks(ctx.network);
  drawOuterSlopes(ctx, ramps);
  lineScenery(ctx, ramps.belt);
  const trees = stationTrees(ramps.trees);
  meadow(
    ctx,
    { left: ramps.left, right: ramps.right, top: MEADOW_NORTH, bottom: 205 },
    ramps.height,
    [...trees, ...ramps.belt.trees],
    [...bankShadows, ...stationLanes, ...yardPaths, ...ramps.belt.paths],
    [
      ...ramps.belt.areas,
      ...(ctx.network.quay ? portFields(ctx.network.quay.start) : []),
    ],
    1,
    0,
    true,
  );
  trees.forEach((p, i) => plant(ctx, p, i, ramps.height(p)));
}

function houses(at: At) {
  const starts = [-151, -85, -14, 62, 132];
  return starts.flatMap((start, i) =>
    Array.from({ length: 5 }, (_, j) => {
      const p = at(start + j * 11.6, -86);
      return townSite(p.x, p.y, Math.PI / 2, 'row', (j + 3 * i) % 9);
    }),
  );
}

export function drawDistrict(ctx: WorldContext, at: At, end: number) {
  drawHinterland(ctx, at);
  drawOuterBank(ctx, at, false);
  drawOuterBank(ctx, at, true);
  const bank = harbourBank(at, end);
  const trees = [...districtTrees(at), ...bank.trees];
  const a = at(-400, -57),
    b = at(end + 59, -274);
  meadow(
    ctx,
    { left: a.x, right: b.x, top: a.y, bottom: b.y },
    bank.height,
    trees,
    [
      ...districtLanes(at),
      ...fieldPaths(at(0, 0)),
      { kind: 'track', width: 2.6, points: bank.path },
      { kind: 'forest', width: 8, strength: 0.62, points: bank.fringe },
      { kind: 'track', width: 3.5, strength: 0.94, points: bank.fringe },
    ],
    [...gardenPlots(at), ...portFields(at(0, 0))],
    1,
    0,
  );
  harbourHomes(ctx, at);
  drawTownHouses(ctx, houses(at));
  trees.forEach((p, i) => plant(ctx, p, i, bank.height(p)));
  const lamps = Array.from({ length: 13 }, (_, i) => at(-150 + i * 28, -74.7));
  addStreetLamps(ctx, townMaterials(ctx), lamps);
}

const yardPaths: TerrainLayout['paths'] = [
  {
    kind: 'track',
    width: 4,
    points: [
      { x: 518, y: 115 },
      { x: 540, y: 118 },
      { x: 610, y: 118 },
      { x: 681, y: 116 },
      { x: 681, y: 87 },
      { x: 677, y: 83 },
    ],
  },
  {
    kind: 'track',
    width: 5,
    points: [
      { x: 611, y: 118 },
      { x: 611, y: 94 },
    ],
  },
  {
    kind: 'track',
    width: 3,
    points: [
      { x: 639, y: 74 },
      { x: 639, y: 87 },
    ],
  },

  {
    kind: 'track',
    width: 4,
    points: [
      { x: 160, y: 115 },
      { x: 518, y: 115 },
      { x: 548, y: 87 },
    ],
  },
  ...[221, 349, 480].map((x) => ({
    kind: 'track' as const,
    width: 4,
    points: [
      { x, y: 98 },
      { x, y: 130 },
    ],
  })),
];

export function drawMillRoad(ctx: WorldContext, at: At) {
  const trees = [
    8, 17, 28, 40, 52, 64, 76, 88, 119, 130, 142, 155, 179, 193,
  ].map((x) => at(x, 38 + Math.sin(x) * 0.7));
  const a = at(200, 140),
    b = at(0, 0);
  const height = (p: Point) =>
    0.012 + (QUAY_LEVEL - 0.022) * ease((p.y - a.y - 97) / 7);
  const paths: TerrainLayout['paths'] = [
    { kind: 'track', width: 5, points: [at(100, 31), at(114, 47)] },
  ];
  meadow(
    ctx,
    { left: a.x, right: b.x, top: a.y, bottom: b.y },
    height,
    trees,
    paths,
    [],
    1,
    0,
  );
  trees.forEach((p, i) => plant(ctx, p, i, height(p)));
  addLightPools(
    ctx,
    Array.from({ length: 10 }, (_, i) => ({
      ...at(10 + 20 * i, 1.4),
      z: QUAY_LEVEL,
    })),
  );
}

function drawOuterBank(ctx: WorldContext, at: At, east: boolean) {
  const bank = outerShore(at, east);
  meadow(
    ctx,
    bank.bounds,
    bank.height,
    bank.trees,
    [
      ...fieldPaths(at(0, 0)),
      { kind: 'forest', width: 10, strength: 0.6, points: bank.verge },
      { kind: 'track', width: 5, strength: 0.92, points: bank.verge },
      { kind: 'track', width: 3, strength: 0.72, points: bank.trail },
    ],
    portFields(at(0, 0)),
    2,
    0,
  );
  bank.trees.forEach((p, i) => plant(ctx, p, i, bank.height(p)));
}

function stationTrees(rampTrees: Point[]) {
  return [
    ...bankTrees,
    ...rampTrees,
    ...yardTrees(),
    ...squareTrees,
    ...approachTrees,
    { x: 610, y: 24 },
    { x: 606, y: 17 },
    { x: 605, y: -15 },
    { x: 613, y: -26 },
  ];
}
