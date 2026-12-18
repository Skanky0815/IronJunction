import { portRoad } from './westhafen-port-road';
import { HALL_AXIS } from '../test-levels/westhafen-layout';
import { mountLoaders } from './westhafen-grab';
import { eastEdge, outerEdge } from './westhafen-shore';
import { drawStationBlocks } from './westhafen-square';
import { house } from './westhafen-neighbourhood';
import {
  plant,
  drawMillRoad,
  drawDistrict,
  drawBanks,
  drawYardLamps,
} from './westhafen-landscape';
import type { Point } from '../shared/types';
import {
  quayWorld,
  WATER_LEVEL,
  QUAY_LEVEL,
  QUAY_HEAD,
  COBBLE,
} from './harbour-quay-model';
import { bedHeight } from './tracks/track3d/track3d-bed-height';
import { gpuLift } from './gpu/gpu-routing';
import { ModelLayer } from './model-layer';
import { paintAssemblyParts } from './modular/drawing';
import { placeAssembly, point } from './modular/assembly';
import { box } from './platform-primitives';
import { createWesthafenModel } from './westhafen-drawing';
import type { WesthafenModel } from './westhafen-drawing';
import {
  WEST_TRUSS,
  EAST_ARCH,
  northQuayPoint,
  WESTHAFEN_HALL,
  WESTHAFEN_ACCESS,
  WESTHAFEN_ROAD_BRIDGE,
  ROAD_PORTAL,
  WESTHAFEN_YARD,
  westhafenScenery,
} from './westhafen-sites';
import type { WorldContext } from './world-view-types';

const APRON_TOP = 0.038;

function site(
  ctx: WorldContext,
  variant: WesthafenModel,
  position: Point,
  angle = 0,
  lift: number | 'apron' = 0,
) {
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const base =
    lift === 'apron'
      ? Math.max(APRON_TOP, bedHeight(ctx.network, position))
      : lift;
  const model = gpuLift(base, () =>
    createWesthafenModel(variant, materials, angle),
  );
  model.position.set(position.x, position.y);
  ctx.layers.world.addChildAt(
    model,
    ctx.layers.world.getChildIndex(ctx.layers.rails) + 1,
  );
}

function drawApron(
  ctx: WorldContext,
  p: Point,
  width: number,
  length: number,
  top = APRON_TOP,
) {
  const apron = new ModelLayer();
  const color = top === QUAY_LEVEL ? COBBLE : 0xa59a88;
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const shapes = [
    box(0, 0, 0.004, width, length, top - 0.004, color, 'paving'),
  ];
  const paving = { id: 'paving', origin: point(), shapes };
  const parts = placeAssembly({ id: 'quay-apron', parts: [paving] }, {});
  paintAssemblyParts(apron, parts, true, materials, true, false);
  apron.position.set(p.x, p.y);
  ctx.layers.world.addChildAt(
    apron,
    ctx.layers.world.getChildIndex(ctx.layers.terrain) + 1,
  );
}

function drawQuayBuildings(ctx: WorldContext) {
  const quay = ctx.network.quay;
  if (!quay) return;
  const at = (x: number, y: number) => quayWorld(quay, { x, y });
  drawApron(ctx, at(0, -0.2), 48.3, quay.length);

  const along = quay.angle;
  const facing = along + Math.PI;
  const end = quay.length;
  drawApron(ctx, at(end, -0.05), 48.45, QUAY_HEAD);
  drawApron(ctx, at(end + 2, -48.5), 32, QUAY_HEAD - 2);
  drawApron(ctx, at(-36, 0), 13, 36, QUAY_LEVEL);
  for (const x of [10, 30, 50, 70])
    site(ctx, 'landing', at(end + QUAY_HEAD, -x), Math.PI, WATER_LEVEL);
  site(ctx, 'row', at(end - 184, -59), facing);
  site(ctx, 'gallery', at(end - 173, -28.5), along);
  drawApron(ctx, at(end - 368, -48.5), 32, 370);
  drawApron(ctx, at(end - 346, -23.8), 9.5, 346 - end - 0.2);
  drawDistrict(ctx, at, end);
  drawShoreWater(ctx, at, along, end);
  for (const x of [-124, -106, -61, -32, 28, 51, 136, 160])
    site(ctx, 'cargo', at(x, -28), along, 0.8);
  drawQuayFreight(ctx, at, along);
  drawShipping(ctx, at, along);
  drawQuayStacks(ctx, at, along);
  drawMillQuay(ctx, (x, y) => northQuayPoint(quay, x, y), along + Math.PI / 2);
}

type QuayPosition = (x: number, y: number) => Point;

function drawShipping(ctx: WorldContext, at: QuayPosition, along: number) {
  for (const x of [40, 160]) {
    site(ctx, 'barge', at(x, 9), along, WATER_LEVEL);
    site(ctx, 'bargeLines', at(x, 0), along, WATER_LEVEL);
  }
  site(ctx, 'steamer', at(100, 7.5), along, WATER_LEVEL);
  site(ctx, 'shipLines', at(100, 0), along, WATER_LEVEL);
  site(ctx, 'tug', at(127, 26), along - 0.34, WATER_LEVEL);
  site(ctx, 'barge', at(47, 17), along + Math.PI, WATER_LEVEL);
  for (let x = 10; x < 200; x += 20) {
    site(ctx, 'fenders', at(x, 0), along, WATER_LEVEL);
    for (const y of [10, 29, 50])
      site(ctx, 'ripples', at(x, y), along, WATER_LEVEL);
  }
}

function drawQuayStacks(ctx: WorldContext, at: QuayPosition, along: number) {
  for (const x of [8, 25, 48, 74, 111, 128, 141, 175, 190]) {
    site(ctx, 'dray', at(x, -18.45), along + (x % 2 ? Math.PI : 0), 'apron');
    site(ctx, 'cargo', at(x - 2, -15.1), along, 'apron');
    site(ctx, 'cargo', at(x, -15.2), along + 0.06, 'apron');
  }
  for (const x of [15, 43, 81, 104, 138, 169, 184]) {
    site(ctx, 'boards', at(x, -14.5), along, 'apron');
    site(ctx, 'boards', at(x, -14.5), along, 1.25);
  }
  for (const x of [6, 21, 51, 79, 113, 149, 178])
    site(ctx, 'handlers', at(x, -16.3), along, 'apron');
  for (const x of [10, 23, 46, 57, 79, 91, 112, 124, 145, 171, 182]) {
    site(ctx, 'cargo', at(x, -2.62), along, QUAY_LEVEL);
    site(ctx, 'cargo', at(x + 1.83, -2.62), along, QUAY_LEVEL);
  }
  for (const x of [5, 23, 71, 85, 125, 133, 170, 182])
    site(ctx, 'casks', at(x, -17.1), along, 'apron');
}

function drawQuayFreight(
  ctx: WorldContext,
  at: (x: number, y: number) => Point,
  along: number,
) {
  const end = ctx.network.quay!.length;
  site(ctx, 'fish', at(end - 95, -48.6), along, 0.8);
  for (const d of [108, 114, 120])
    site(ctx, 'boards', at(end - d, -30.4), along, 0.8);
  site(ctx, 'handlers', at(101, -16.8), along, 'apron');
  for (const x of [19, 58, 118, 153])
    site(ctx, 'boards', at(x, -16.7), along, 'apron');
  for (const x of [35, 89, 158]) site(ctx, 'casks', at(x, -16), along, 'apron');
  for (const x of [-129, -55, 65, 106, 180])
    site(ctx, 'dray', at(x, -70.5), along + 0.04, 'apron');
  for (const x of [12, 31, 94, 143, 166])
    site(ctx, 'cargo', at(x, -16.9), along, 'apron');
}

function drawYardFront(ctx: WorldContext) {
  for (const x of [190, 256, 308, 388, 440])
    site(ctx, 'warehouse', { x, y: 105 }, 0, 'apron');
  house(ctx, 'smithy', { x: 498, y: 105 }, Math.PI);
  house(ctx, 'cottage', { x: 522, y: 78 }, Math.PI / 2);
  for (const x of [182, 241, 281, 332, 396, 427, 459, 498])
    site(ctx, 'dray', { x, y: 93 }, x % 2 ? Math.PI + 0.12 : -0.17, 'apron');
  for (const x of [204, 249, 319, 382, 451]) {
    site(ctx, 'boards', { x, y: 93 }, 0, 'apron');
    site(ctx, 'casks', { x: x + 5, y: 94 }, 0, 'apron');
    site(ctx, 'cargo', { x: x - 6, y: 94 }, 0, 'apron');
  }
  for (const x of [231, 303, 414, 487])
    site(ctx, 'handlers', { x, y: 93 }, Math.PI, 'apron');
  for (const x of [214, 301, 371, 423, 486])
    site(ctx, 'dray', { x, y: 81.8 }, 0.09, 'apron');
}

function drawForwardingYard(ctx: WorldContext) {
  drawApron(ctx, { x: 531, y: 72 }, 88, 11.6);
  site(ctx, 'shelter', { x: 555, y: 75.8 }, Math.PI, APRON_TOP);
  for (const x of [536, 545, 553, 566, 571]) {
    site(ctx, 'cargo', { x, y: 77.2 }, 0, APRON_TOP + 0.8);
    site(ctx, 'casks', { x: x + 2, y: 74.6 }, 0, APRON_TOP + 0.8);
  }
  for (const x of [542, 568, 596, 616])
    site(ctx, 'dray', { x, y: 81.3 }, x === 596 ? Math.PI + 0.13 : 0, 'apron');
  for (const x of [583, 590, 603, 610]) {
    site(ctx, 'boards', { x, y: 74 }, 0, 'apron');
    site(ctx, 'boards', { x, y: 76.3 }, 0, 'apron');
    if (x !== 590) site(ctx, 'boards', { x, y: 74 }, 0, APRON_TOP + 1.21);
  }
  site(ctx, 'handlers', { x: 586, y: 79 }, 0, 'apron');
  drawApron(ctx, { x: 651, y: 62 }, 25, 16);
  drawApron(ctx, { x: 651, y: 78 }, 14, 5.6);
  house(ctx, 'cottage', { x: 660, y: 68 }, 0, APRON_TOP);
  site(ctx, 'wharfLamp', { x: 652, y: 76 }, 0, APRON_TOP);
  site(ctx, 'dray', { x: 667, y: 75 }, 0.1, APRON_TOP);
  site(ctx, 'handlers', { x: 669, y: 71 }, 0, APRON_TOP);
  for (const x of [668, 672])
    for (const y of [64, 67]) site(ctx, 'cargo', { x, y }, 0, APRON_TOP);
  drawTimberDepot(ctx);
}

function drawTimberDepot(ctx: WorldContext) {
  drawApron(ctx, { x: 547, y: 90.4 }, 124, 24);
  site(ctx, 'warehouse', { x: 578, y: 106 }, 0, APRON_TOP);
  site(ctx, 'shelter', { x: 641, y: 108 }, 0, APRON_TOP);
  for (const x of [557, 572, 581, 593, 599])
    site(ctx, 'cargo', { x, y: 98.6 }, 0, APRON_TOP + 0.78);
  for (const x of [554, 589, 609, 633, 655])
    site(ctx, 'dray', { x, y: 93.6 }, x === 609 ? 1.52 : 0.07, APRON_TOP);
  for (const x of [616, 624, 632, 647, 655, 664]) {
    for (const y of [96.5, 98.5]) site(ctx, 'boards', { x, y }, 0, APRON_TOP);
    if (x !== 664) site(ctx, 'boards', { x, y: 107 }, 0, APRON_TOP + 0.8);
    if (x !== 632) site(ctx, 'boards', { x, y: 98.5 }, 0, APRON_TOP + 1.21);
  }
  for (const x of [563, 601, 640, 659])
    site(ctx, 'handlers', { x, y: x > 610 ? 102 : 95 }, Math.PI, APRON_TOP);
  house(ctx, 'smithy', { x: 687, y: 101 }, Math.PI / 2);
}

function drawLoadingYard(ctx: WorldContext) {
  const { x, y } = WESTHAFEN_YARD;
  drawYardLamps(ctx);
  drawApron(ctx, { x: 163, y: y - 3.2 }, 351, 35);
  drawYardFront(ctx);
  site(ctx, 'gallery', { x: 340, y: y + 0.25 }, Math.PI);
  for (const offset of [-70, -30, 8, 71, 112, 163, 210, 239]) {
    site(ctx, 'cargo', { x: x + offset - 12, y }, 0, 0.8);
    site(ctx, 'cargo', { x: x + offset + 5, y: y + 5.2 }, 0, 'apron');
  }
}

export function drawWesthafen(ctx: WorldContext) {
  if (!westhafenScenery()) return;
  drawBanks(ctx);
  site(ctx, 'steelArch', EAST_ARCH);
  site(ctx, 'steelTruss', WEST_TRUSS);
  drawStationBlocks(ctx);
  cleaningYard(ctx);
  site(ctx, 'concourse', { x: -7, y: 20.5 }, 0, 6);
  site(ctx, 'throughHall', { x: 107.4, y: HALL_AXIS }, 0, 6);
  site(ctx, 'stairs', { x: 0, y: HALL_AXIS }, 0, 6);
  site(ctx, 'hall', WESTHAFEN_HALL, 0, 6);
  stationSquare(ctx);
  site(ctx, 'reception', { x: -15, y: -15 }, 0, 6);
  site(ctx, 'dray', { x: -33, y: -29 }, 0, 6.071);
  site(ctx, 'dray', { x: 6, y: -29 }, Math.PI, 6.071);
  site(ctx, 'portal', ROAD_PORTAL);
  site(ctx, 'street', WESTHAFEN_ROAD_BRIDGE);
  site(ctx, 'access', WESTHAFEN_ACCESS);
  drawForwardingYard(ctx);
  site(ctx, 'dray', { x: 594, y: 39.5 }, 0, 0.041);
  site(ctx, 'handlers', { x: 258, y: 81 }, 0, 'apron');
  site(ctx, 'dray', { x: 270, y: 82 }, 0.12, 'apron');
  site(ctx, 'boards', { x: 180, y: 81 }, 0, 'apron');
  site(ctx, 'casks', { x: 322, y: 81 }, 0, 'apron');
  drawQuayBuildings(ctx);
  drawLoadingYard(ctx);
  portRoad(ctx, site, drawApron, plant);
}

function drawCoalYard(ctx: WorldContext) {
  const end = ctx.network.nodes.k2e?.point;
  if (!end) return;
  const at = (x: number, y: number) => ({ x: end.x + x, y: end.y + y });
  drawApron(ctx, at(4, -22), 145, 19);
  drawApron(ctx, at(4, 9), 145, 8);
  const pivots = [21, 56, 91].map((x) => at(x, 0));
  for (const pivot of pivots) site(ctx, 'coalLoading', pivot, 0, APRON_TOP);
  site(ctx, 'conveyor', pivots[2], 0, APRON_TOP);
  mountLoaders(ctx, pivots, APRON_TOP);
  for (const x of [12, 49, 87, 125])
    site(ctx, 'wharfLamp', at(x, 16), 0, APRON_TOP);
  for (const x of [36, 79, 117])
    site(ctx, 'dray', at(x, 13), x === 79 ? Math.PI : 0, APRON_TOP);
}

function drawMillQuay(ctx: WorldContext, at: QuayPosition, along: number) {
  drawApron(ctx, at(200, 36), 200, 36, QUAY_LEVEL);
  drawMillRoad(ctx, at);
  drawCoalYard(ctx);
  for (let x = 10; x < 200; x += 20) {
    site(ctx, 'wharfLamp', at(x, 1.4), along, QUAY_LEVEL);
    site(ctx, 'landing', at(x, 0), along, WATER_LEVEL);
    site(ctx, 'fenders', at(x, 0), along + Math.PI, WATER_LEVEL);
  }
  site(ctx, 'mill', at(50, 18), along, QUAY_LEVEL);
  for (const x of [23, 77]) site(ctx, 'loft', at(x, 18), along, QUAY_LEVEL);
  site(ctx, 'warehouse', at(173, 19), along, QUAY_LEVEL);
  site(ctx, 'shelter', at(122, 16), along, QUAY_LEVEL);
  for (const x of [50, 120, 170]) {
    site(ctx, x === 50 ? 'grain' : 'barge', at(x, -6.5), along, WATER_LEVEL);
    site(ctx, 'grainLines', at(x, 0), along + Math.PI, WATER_LEVEL);
  }
  drawMillGoods(ctx, at, along);
  for (let x = 70; x < 194; x += 24)
    for (const y of [-12, -36, -61, -89, -125, -155, -192, -229])
      site(ctx, 'ripples', at(x, y), along, WATER_LEVEL);
}

function drawMillGoods(ctx: WorldContext, at: QuayPosition, along: number) {
  for (const x of [105, 112, 119, 126, 133, 140]) {
    site(ctx, 'boards', at(x, 4), along, QUAY_LEVEL);
    site(ctx, 'boards', at(x, 4), along, QUAY_LEVEL + 1.21);
    site(ctx, 'boards', at(x, 15), along, QUAY_LEVEL + 0.8);
  }
  for (const x of [8, 22, 41, 65, 89, 121, 134, 158, 181]) {
    site(ctx, 'dray', at(x, 7.4), along + (x % 2 ? Math.PI : 0), QUAY_LEVEL);
    if (x < 100 || x > 148)
      site(
        ctx,
        'cargo',
        at(x, x > 148 ? 11.4 : 10.3),
        along,
        QUAY_LEVEL + 0.78,
      );
  }
  for (const x of [9, 22, 37, 56, 74, 89, 151, 162, 179, 187]) {
    site(ctx, 'casks', at(x, 3.6), along, QUAY_LEVEL);
    site(ctx, 'cargo', at(x + 2.7, 3.4), along, QUAY_LEVEL);
  }
  for (const x of [15, 34, 82, 107, 139, 168])
    site(ctx, 'handlers', at(x, 6), along, QUAY_LEVEL);
}

function drawShoreWater(
  ctx: WorldContext,
  at: QuayPosition,
  along: number,
  end: number,
) {
  for (let y = -230; y < end - 14; y += 21)
    site(ctx, 'ripples', at(y, -eastEdge(y) - 16), along, WATER_LEVEL);
  for (const east of [false, true]) {
    for (let i = 0; i < 18; i++) {
      const x = (east ? 290 : 215) + i * 27;
      const y = outerEdge(x, east) + 14 + 7 * Math.sin(i * 1.88);
      site(ctx, 'ripples', at(y, east ? -x : x), along, WATER_LEVEL);
    }
  }
}

function stationSquare(ctx: WorldContext) {
  stationPost(ctx);
  site(ctx, 'square', { x: 0, y: 0 }, 0, 6);
  site(ctx, 'market', { x: -87, y: -35 }, 0, 6.063);
  site(ctx, 'kiosk', { x: -35, y: -23.5 }, Math.PI, 6.055);
  site(ctx, 'fountain', { x: -15, y: -36 }, 0, 6.055);
  for (const [x, y, a] of [
    [-111, -34, 1.57],
    [-62, -48, 0],
    [64, -17, 0],
    [183, -48, 3.14],
    [316, -17, 3.14],
    [-153, -86, 0],
  ])
    site(ctx, 'dray', { x, y }, a, 6.06);
}

function cleaningYard(ctx: WorldContext) {
  const { x, y } = ctx.network.nodes.r2e.point;
  site(ctx, 'washing', { x: x - 36, y }, 0, 6);
  site(ctx, 'washHouse', { x: x + 5.25, y }, Math.PI / 2, 6);
}
function stationPost(ctx: WorldContext) {
  site(ctx, 'post', { x: -38, y: 28 }, Math.PI, 6.055);
  site(ctx, 'parcelDock', { x: -60, y: 26 }, Math.PI, 6.055);
  for (const x of [-69, -66, -57, -53])
    site(ctx, 'cargo', { x, y: 24.7 }, 0, 6.855);
  site(ctx, 'dray', { x: -54, y: 16.8 }, 0, 6.068);
  for (const x of [-78, -64, -48, -28])
    site(ctx, 'wharfLamp', { x, y: 15.5 }, 0, 6.055);
}
