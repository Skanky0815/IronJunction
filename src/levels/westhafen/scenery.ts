import { arch, truss } from './structures';
import { drawBanks, drawMillRoad, drawDistrict } from './landscape';
import { stationRows, shops } from './town';
import { roads, street, access } from './roads';
import { portal } from './terrain';
import { Layout, type Scenery } from '../scenery';
import type { Network, Point } from '../../shared/types';
import { quayWorld, QUAY_HEAD, QUAY_LEVEL, WATER_LEVEL } from '../quay';
import { eastEdge, outerEdge } from './shore';
import { portRoad } from './port-road';
import {
  WEST_TRUSS,
  EAST_ARCH,
  northQuayPoint,
  WESTHAFEN_ACCESS,
  WESTHAFEN_ROAD_BRIDGE,
  ROAD_PORTAL,
  WESTHAFEN_YARD,
} from './landmarks';
import { apronTop as APRON_TOP } from './objects';
export const scenery: Scenery = {
  layout,
  roads,
  waterfront: true,
  quayCranes({ cranes }) {
    const [a, b, c] = cranes;
    return [
      [a, 0, 0.44, 15, 3],
      [66, 2.38, 0.32, 19, 12],
      [b, 0.31, 0.23, 13, 1],
      [136, -2.38, 0.32, 17, 6],
      [c, 0, 0.4, 21, 15],
    ].map(([distance, yaw, span, period, phase], i) => ({
      distance,
      yaw,
      span,
      period,
      phase,
      loaded: i !== 2,
      height: i % 2 ? 4.8 : 2.2,
    }));
  },
};
export const yardLamps = [
  177, 214, 254, 287, 323, 360, 394, 427, 467, 507, 540, 580, 620, 660,
].map((x) => ({ x, y: 91.2 }));
function drawQuayBuildings(plan: Layout) {
  const quay = plan.network.quay;
  if (!quay) return;
  const at = (x: number, y: number) => quayWorld(quay, { x, y });
  plan.pave(at(0, -0.2), 48.3, quay.length);

  const along = quay.angle;
  const end = quay.length;
  plan.pave(at(end, -0.05), 48.45, QUAY_HEAD);
  plan.pave(at(end + 2, -48.5), 32, QUAY_HEAD - 2);
  plan.pave(at(-36, 0), 13, 36, QUAY_LEVEL);
  for (const x of [10, 30, 50, 70])
    plan.model('landing', at(end + QUAY_HEAD, -x), Math.PI, WATER_LEVEL);
  plan.pave(at(end - 368, -48.5), 32, 370);
  plan.pave(at(end - 346, -23.8), 9.5, 346 - end - 0.2);
  drawDistrict(plan, at, end);
  drawShoreWater(plan, at, along, end);
  drawQuayFreight(plan, at, along);
  drawShipping(plan, at, along);
  drawQuayStacks(plan, at, along);
  drawMillQuay(plan, (x, y) => northQuayPoint(quay, x, y), along + Math.PI / 2);
}

type QuayPosition = (x: number, y: number) => Point;

function drawShipping(plan: Layout, at: QuayPosition, along: number) {
  for (const x of [40, 160]) {
    plan.model('crateBarge', at(x, 9), along, WATER_LEVEL);
    plan.model('bargeLines', at(x, 0), along, WATER_LEVEL);
  }
  plan.model('steamer', at(100, 7.5), along, WATER_LEVEL);
  plan.model('shipLines', at(100, 0), along, WATER_LEVEL);
  plan.model('tug', at(127, 26), along - 0.34, WATER_LEVEL);
  plan.model('barge', at(47, 17), along + Math.PI, WATER_LEVEL);
  for (let x = 10; x < 200; x += 20) {
    plan.model('fenders', at(x, 0), along, WATER_LEVEL);
    for (const y of [10, 29, 50])
      plan.model('ripples', at(x, y), along, WATER_LEVEL);
  }
}

function drawQuayStacks(plan: Layout, at: QuayPosition, along: number) {
  for (const x of [8, 25, 48, 74, 111, 128, 141, 175, 190]) {
    plan.model('dray', at(x, -18.45), along + (x % 2 ? Math.PI : 0), 'apron');
    plan.model('cargo', at(x - 2, -15.1), along, 'apron');
    plan.model('cargo', at(x, -15.2), along + 0.06, 'apron');
  }
  for (const x of [15, 43, 81, 104, 138, 169, 184]) {
    plan.model('boards', at(x, -14.5), along, 'apron');
    plan.model('boards', at(x, -14.5), along, 1.25);
  }
  for (const x of [6, 21, 51, 79, 113, 149, 178])
    plan.model('handlers', at(x, -16.3), along, 'apron');
  for (const x of [5, 23, 71, 85, 125, 133, 170, 182])
    plan.model('casks', at(x, -17.1), along, 'apron');
}

function drawQuayFreight(
  plan: Layout,
  at: (x: number, y: number) => Point,
  along: number,
) {
  plan.model('handlers', at(101, -16.8), along, 'apron');
  for (const x of [19, 58, 118, 153])
    plan.model('boards', at(x, -16.7), along, 'apron');
  for (const x of [35, 89, 158])
    plan.model('casks', at(x, -16), along, 'apron');
  for (const x of [-129, -55, 65, 106, 180])
    plan.model('dray', at(x, -70.5), along + 0.04, 'apron');
  for (const x of [12, 31, 94, 143, 166])
    plan.model('cargo', at(x, -16.9), along, 'apron');
}

function drawYardFront(plan: Layout) {
  plan.house('smithy', { x: 498, y: 105 }, Math.PI);
  plan.house('cottage', { x: 522, y: 78 }, Math.PI / 2);
  for (const x of [182, 241, 281, 332, 396, 427, 459, 498])
    plan.model('dray', { x, y: 93 }, x % 2 ? Math.PI + 0.12 : -0.17, 'apron');
  for (const x of [204, 249, 319, 382, 451]) {
    plan.model('boards', { x, y: 93 }, 0, 'apron');
    plan.model('casks', { x: x + 5, y: 94 }, 0, 'apron');
    plan.model('cargo', { x: x - 6, y: 94 }, 0, 'apron');
  }
  for (const x of [231, 303, 414, 487])
    plan.model('handlers', { x, y: 93 }, Math.PI, 'apron');
  for (const x of [214, 301, 371, 423, 486])
    plan.model('dray', { x, y: 81.8 }, 0.09, 'apron');
}

function drawForwardingYard(plan: Layout) {
  plan.pave({ x: 531, y: 72 }, 88, 11.6);
  for (const x of [536, 545, 553, 566, 571]) {
    plan.model('cargo', { x, y: 77.2 }, 0, APRON_TOP + 0.8);
    plan.model('casks', { x: x + 2, y: 74.6 }, 0, APRON_TOP + 0.8);
  }
  for (const x of [542, 568, 596, 616])
    plan.model('dray', { x, y: 81.3 }, x === 596 ? Math.PI + 0.13 : 0, 'apron');
  for (const x of [583, 590, 603, 610]) {
    plan.model('boards', { x, y: 74 }, 0, 'apron');
    plan.model('boards', { x, y: 76.3 }, 0, 'apron');
    if (x !== 590) plan.model('boards', { x, y: 74 }, 0, APRON_TOP + 1.21);
  }
  plan.model('handlers', { x: 586, y: 79 }, 0, 'apron');
  plan.pave({ x: 651, y: 62 }, 25, 16);
  plan.pave({ x: 651, y: 78 }, 14, 5.6);
  plan.house('cottage', { x: 660, y: 68 }, 0, APRON_TOP);
  plan.model('wharfLamp', { x: 652, y: 76 }, 0, APRON_TOP);
  plan.model('dray', { x: 667, y: 75 }, 0.1, APRON_TOP);
  plan.model('handlers', { x: 669, y: 71 }, 0, APRON_TOP);
  for (const x of [668, 672])
    for (const y of [64, 67]) plan.model('cargo', { x, y }, 0, APRON_TOP);
  drawTimberDepot(plan);
}

function drawTimberDepot(plan: Layout) {
  plan.pave({ x: 547, y: 90.4 }, 124, 24);
  for (const x of [557, 572, 581, 593, 599])
    plan.model('cargo', { x, y: 98.6 }, 0, APRON_TOP + 0.78);
  for (const x of [554, 589, 609, 633, 655])
    plan.model('dray', { x, y: 93.6 }, x === 609 ? 1.52 : 0.07, APRON_TOP);
  for (const x of [616, 624, 632, 647, 655, 664]) {
    for (const y of [96.5, 98.5]) plan.model('boards', { x, y }, 0, APRON_TOP);
    if (x !== 664) plan.model('boards', { x, y: 107 }, 0, APRON_TOP + 0.8);
    if (x !== 632) plan.model('boards', { x, y: 98.5 }, 0, APRON_TOP + 1.21);
  }
  for (const x of [563, 601, 640, 659])
    plan.model('handlers', { x, y: x > 610 ? 102 : 95 }, Math.PI, APRON_TOP);
  plan.house('smithy', { x: 687, y: 101 }, Math.PI / 2);
}

function drawLoadingYard(plan: Layout) {
  const { x, y } = WESTHAFEN_YARD;
  plan.lamps(yardLamps);
  plan.pave({ x: 163, y: y - 3.2 }, 351, 35);
  drawYardFront(plan);
  for (const offset of [-70, -30, 8, 71, 112, 163, 210, 239]) {
    plan.model('cargo', { x: x + offset + 5, y: y + 5.2 }, 0, 'apron');
  }
}

function depotTrees(plan: Layout) {
  const { x, y } = plan.network.nodes.bwe.point;
  plan.plant({ x: x + 7.6, y: y + 32 }, 4, 0.02, 0.76);
  plan.plant({ x: x - 7.5, y: y + 35 }, 1, 0.02, 0.62);
}

function layout(network: Network) {
  const plan = new Layout(network);

  drawBanks(plan);
  depotTrees(plan);
  plan.model({ variant: 'steelArch', design: arch }, EAST_ARCH);
  plan.model({ variant: 'steelTruss', design: truss }, WEST_TRUSS);
  plan.items.push({
    kind: 'townHouses',
    housing: { frontages: { rows: stationRows, shops } },
    z: 6.04,
  });
  stationSquare(plan);
  plan.model('dray', { x: -33, y: -29 }, 0, 6.071);
  plan.model('dray', { x: 6, y: -29 }, Math.PI, 6.071);
  plan.model({ variant: 'portal', design: portal }, ROAD_PORTAL);
  plan.model({ variant: 'street', design: street }, WESTHAFEN_ROAD_BRIDGE);
  plan.model({ variant: 'access', design: access }, WESTHAFEN_ACCESS);
  drawForwardingYard(plan);
  plan.model('dray', { x: 594, y: 39.5 }, 0, 0.041);
  plan.model('handlers', { x: 258, y: 81 }, 0, 'apron');
  plan.model('dray', { x: 270, y: 82 }, 0.12, 'apron');
  plan.model('boards', { x: 180, y: 81 }, 0, 'apron');
  plan.model('casks', { x: 322, y: 81 }, 0, 'apron');
  drawQuayBuildings(plan);
  drawLoadingYard(plan);
  portRoad(plan);
  return plan.items;
}

function drawCoalYard(plan: Layout) {
  const end = plan.network.nodes.k2e?.point;
  if (!end) return;
  const at = (x: number, y: number) => ({ x: end.x + x, y: end.y + y });
  plan.pave(at(4, -22), 145, 19);
  plan.pave(at(4, 9), 145, 8);
  for (const x of [12, 49, 87, 125])
    plan.model('wharfLamp', at(x, 16), 0, APRON_TOP);
  for (const x of [36, 79, 117])
    plan.model('dray', at(x, 13), x === 79 ? Math.PI : 0, APRON_TOP);
}

function drawMillQuay(plan: Layout, at: QuayPosition, along: number) {
  plan.pave(at(200, 36), 200, 36, QUAY_LEVEL);
  drawMillRoad(plan, at);
  drawCoalYard(plan);
  for (let x = 10; x < 200; x += 20) {
    plan.model('wharfLamp', at(x, 1.4), along, QUAY_LEVEL);
    plan.model('landing', at(x, 0), along, WATER_LEVEL);
    plan.model('fenders', at(x, 0), along + Math.PI, WATER_LEVEL);
  }
  for (const x of [50, 120, 170]) {
    plan.model(x === 50 ? 'grain' : 'barge', at(x, -6.5), along, WATER_LEVEL);
    plan.model('grainLines', at(x, 0), along + Math.PI, WATER_LEVEL);
  }
  drawMillGoods(plan, at, along);
  for (let x = 70; x < 194; x += 24)
    for (const y of [-12, -36, -61, -89, -125, -155, -192, -229])
      plan.model('ripples', at(x, y), along, WATER_LEVEL);
}

function drawMillGoods(plan: Layout, at: QuayPosition, along: number) {
  for (const x of [105, 112, 119, 126, 133, 140]) {
    plan.model('boards', at(x, 4), along, QUAY_LEVEL);
    plan.model('boards', at(x, 4), along, QUAY_LEVEL + 1.21);
    plan.model('boards', at(x, 15), along, QUAY_LEVEL + 0.8);
  }
  for (const x of [8, 22, 41, 65, 89, 121, 134, 158, 181]) {
    plan.model('dray', at(x, 7.4), along + (x % 2 ? Math.PI : 0), QUAY_LEVEL);
    if (x < 100 || x > 148)
      plan.model(
        'cargo',
        at(x, x > 148 ? 11.4 : 10.3),
        along,
        QUAY_LEVEL + 0.78,
      );
  }
  for (const x of [9, 22, 37, 56, 74, 89, 151, 162, 179, 187]) {
    plan.model('casks', at(x, 3.6), along, QUAY_LEVEL);
    plan.model('cargo', at(x + 2.7, 3.4), along, QUAY_LEVEL);
  }
  for (const x of [15, 34, 82, 107, 139, 168])
    plan.model('handlers', at(x, 6), along, QUAY_LEVEL);
}

function drawShoreWater(
  plan: Layout,
  at: QuayPosition,
  along: number,
  end: number,
) {
  for (let y = -230; y < end - 14; y += 21)
    plan.model('ripples', at(y, -eastEdge(y) - 16), along, WATER_LEVEL);
  for (const east of [false, true]) {
    for (let i = 0; i < 18; i++) {
      const x = (east ? 290 : 215) + i * 27;
      const y = outerEdge(x, east) + 14 + 7 * Math.sin(i * 1.88);
      plan.model('ripples', at(y, east ? -x : x), along, WATER_LEVEL);
    }
  }
}

function stationSquare(plan: Layout) {
  stationPost(plan);
  for (const [x, y, a] of [
    [-111, -34, 1.57],
    [-62, -48, 0],
    [64, -17, 0],
    [183, -48, 3.14],
    [316, -17, 3.14],
    [-153, -86, 0],
  ])
    plan.model('dray', { x, y }, a, 6.06);
}

function stationPost(plan: Layout) {
  for (const x of [-69, -66, -57, -53])
    plan.model('cargo', { x, y: 24.7 }, 0, 6.855);
  plan.model('dray', { x: -54, y: 16.8 }, 0, 6.068);
  for (const x of [-78, -64, -48, -28])
    plan.model('wharfLamp', { x, y: 15.5 }, 0, 6.055);
}
