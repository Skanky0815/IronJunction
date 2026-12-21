import type { Layout, Town } from '../scenery';
import type { Point } from '../../shared/types';
import type { TerrainLayout } from '../../rendering/terrain/terrain-weights';
import { WATER_REACH, QUAY_LEVEL } from '../quay';
import { bankTrees, bankShadows, yardTrees, yardPaths } from './green';
import { fieldPaths, portFields } from './fields';
import { MEADOW_NORTH } from './ramps';
import { westhafenBanks, ease } from './relief';
import { harbourBank, outerShore } from './shore';
import { squareTrees, starts, base, rows } from './town';
import {
  districtTrees,
  districtLanes,
  gardenPlots,
  stationLanes,
  approachTrees,
  cottages,
  stationHomes,
} from './neighbourhood';
import { cottages as lineCottages, species } from './line-scenery';
import { X, YARD_DEPTH } from './layout';
import { stationGreen } from './station-green';
type At = (x: number, y: number) => Point;
function drawOuterSlopes(
  ctx: Layout,
  ramps: ReturnType<typeof westhafenBanks>,
) {
  for (const [left, right] of [
    [ramps.west, ramps.left],
    [ramps.right, ramps.east],
  ]) {
    ctx.meadow(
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

export function drawBanks(ctx: Layout) {
  stationCottages(ctx);
  ctx.items.push({
    kind: 'allotments',
    rows: starts.map((x, i) => ({ x, y: -3.1, z: base, widths: rows[i] })),
  });
  stationGreen(ctx);
  const ramps = westhafenBanks(ctx.network);
  drawOuterSlopes(ctx, ramps);
  trackside(ctx, ramps.belt);
  const trees = stationTrees(ramps.trees);
  ctx.meadow(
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
  ctx.grove(trees, ramps.height);
}

function houses(at: At): Town['buildings'] {
  const starts = [-151, -85, -14, 62, 132];
  return starts.flatMap((start, i) =>
    Array.from({ length: 5 }, (_, j) => {
      const p = at(start + j * 11.6, -86);
      return [
        p.x,
        p.y,
        Math.PI / 2,
        'row',
        (j + 3 * i) % 9,
      ] as Town['buildings'][number];
    }),
  );
}

export function drawDistrict(ctx: Layout, at: At, end: number) {
  drawHinterland(ctx, at);
  drawOuterBank(ctx, at, false);
  drawOuterBank(ctx, at, true);
  const bank = harbourBank(at, end);
  const trees = [...districtTrees(at), ...bank.trees];
  const a = at(-400, -57),
    b = at(end + 59, -274);
  ctx.meadow(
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
  const housing = { buildings: houses(at) };
  ctx.items.push({ kind: 'townHouses', housing, z: 0 });
  ctx.grove(trees, bank.height);
  const lamps = Array.from({ length: 13 }, (_, i) => at(-150 + i * 28, -74.7));
  ctx.lamps(lamps);
}

export function drawMillRoad(ctx: Layout, at: At) {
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
  ctx.meadow(
    { left: a.x, right: b.x, top: a.y, bottom: b.y },
    height,
    trees,
    paths,
    [],
    1,
    0,
  );
  ctx.grove(trees, height);
  ctx.items.push({
    kind: 'lightPools',
    points: Array.from({ length: 10 }, (_, i) => ({
      ...at(10 + 20 * i, 1.4),
      z: QUAY_LEVEL,
    })),
  });
}

function drawOuterBank(ctx: Layout, at: At, east: boolean) {
  const bank = outerShore(at, east);
  ctx.meadow(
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
  ctx.grove(bank.trees, bank.height);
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
export function drawHinterland(ctx: Layout, at: At) {
  const origin = at(0, 0);
  const strip = (west: number, east: number, north: number, south: number) => {
    const bounds = {
      left: origin.x + west,
      right: origin.x + east,
      top: origin.y + north,
      bottom: origin.y + south,
    };
    const height = (p: Point) =>
      p.x < 750 && p.y > 168 && p.y < 219 ? 0.026 : 0.002;
    ctx.meadow(
      bounds,
      height,
      [],
      fieldPaths(origin),
      portFields(origin),
      north < -550 ? 12 : 3,
      0,
    );
  };
  strip(-WATER_REACH, WATER_REACH, -2200, -465);
  strip(-WATER_REACH, 0, -465, -400);
  strip(0, WATER_REACH, -465, -400);
  strip(-WATER_REACH, 57, -400, -140);
  strip(0, 57, -140, 0);
}
function lineBuildings(ctx: Layout) {
  const z = YARD_DEPTH + 0.02;
  for (const [i, x] of lineCottages.entries()) {
    ctx.house(i % 2 ? 'single-rear' : 'double-rear', { x, y: -24 }, 0, z);
    if (i !== 3)
      ctx.house(i === 1 ? 'house' : 'single-rear', { x: x - 18, y: -24 }, 0, z);
    if (i !== 4)
      ctx.house(
        'barn',
        { x: x + 19, y: i % 2 ? -32 : -24 },
        i % 2 ? Math.PI / 2 : 0,
        z,
      );
  }
}
export function harbourHomes(ctx: Layout, at: At) {
  cottages.forEach((x, i) =>
    ctx.house(
      i % 3 === 0 ? 'estate' : i % 3 === 1 ? 'single-rear' : 'double-rear',
      at(x, -103),
      Math.PI / 2,
    ),
  );
}

export function stationCottages(ctx: Layout) {
  stationHomes.forEach((x, i) =>
    ctx.house(
      (['estate-house', 'house', 'cottage', 'house'] as const)[i],
      { x, y: -24 },
      0,
      6.04,
    ),
  );
}
function trackside(
  plan: Layout,
  belt: ReturnType<typeof westhafenBanks>['belt'],
) {
  plan.items.push({
    kind: 'trackside',
    belt: {
      trees: belt.trees,
      species,
      height: YARD_DEPTH,
      divide: 0,
      wires: [
        { from: belt.west, to: -785, y: -6 },
        { from: X.northBend, to: belt.east, y: -6 },
      ],
    },
  });
  plan.items.push(
    { kind: 'farms', farms: belt.farms },
    { kind: 'pastures', paddocks: belt.paddocks, stacks: belt.stacks },
  );
  lineBuildings(plan);
}
