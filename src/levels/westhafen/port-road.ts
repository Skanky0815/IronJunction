import { shops } from './town';
import type { GardenLane } from '../scenery';
import { fieldPaths, woods, paddocks, stacks, farms } from './fields';
import type { Layout } from '../scenery';
const level = 0.052;
const turn = Math.PI / 2;

const fronts = [
  ...[-254, -184, -86, -16, 116, 186, 255, 339, 411].map((x) => ({
    x,
    y: 240,
    back: false,
  })),
  ...[163, 274, 404].map((x) => ({ x, y: 153, back: false })),
  ...[36, 292, 449].map((x) => ({ x, y: 250, back: true })),
];

export function streetStrips(west: number, end: number) {
  const strips: number[][] = [];
  const strip = (x: number, y: number, w: number, d: number) =>
    strips.push([x, y, w, d]);
  strip(west - 3.5, 155, 487 - west, 7);
  for (const x of [221, 349, 480])
    strip(x - 3.15, 105, x === 480 ? 6.65 : 6.3, 50);
  strip(west - 3.5, 162, 7, end - 162);
  strip(west + 3.5, 242, 480 - west, 6);
  for (const x of [-124, 76, 293, 480]) strip(x - 3, 162, 6, 80);
  return strips;
}
function road(plan: Layout, west: number, end: number) {
  for (const [x, y, w, d] of streetStrips(west, end))
    plan.pave({ x, y }, w, d, 0.044);
  const lamps = Array.from({ length: 20 }, (_, i) => ({
    x: -276 + i * 39,
    y: i % 2 ? 154 : 163,
  })).filter((p) =>
    [-124, 76, 221, 293, 349, 480].every((x) => Math.abs(p.x - x) > 5),
  );
  for (let y = 182; y < end - 10; y += 36) lamps.push({ x: west + 4.4, y });
  plan.lamps(lamps);
}

function depot(
  plan: Layout,
  x: number,
  y: number,
  angle: number,
  timber: boolean,
) {
  const at = (u: number, v: number) => ({
    x: x + u * Math.cos(angle) - v * Math.sin(angle),
    y: y + u * Math.sin(angle) + v * Math.cos(angle),
  });
  const w = angle === turn ? 36 : 78;
  const d = angle === turn ? 78 : 36;
  plan.pave({ x: x - w / 2, y: y - d / 2 }, w, d, level);
  plan.model(timber ? 'shelter' : 'warehouse', at(0, 7), angle, level);
  for (const u of [-31, -22, -13, 4, 13, 22, 31]) {
    const kind = timber ? 'boards' : u % 2 ? 'casks' : 'cargo';
    plan.model(kind, at(u, -5), angle, level);
    if (timber || u % 2) plan.model(kind, at(u, -8), angle, level);
    if (timber && u % 2) plan.model('boards', at(u, -5), angle, level + 1.21);
    if (timber && Math.abs(u) < 22)
      plan.model('cargo', at(u, 7), angle, level + 0.8);
  }
  plan.model('dray', at(-6, -12), angle + 0.14, level);
  plan.model('dray', at(30, 3), angle + turn, level);
  plan.model('handlers', at(15, -9), angle, level);
  plan.model('wharfLamp', at(-36, -14), angle, level);
}

function trades(plan: Layout) {
  for (const [x, y] of [
    [-208, 180],
    [147, 180],
    [411, 180],
    [-38, 266],
    [213, 266],
  ]) {
    plan.pave({ x: x - 31, y: y - 18 }, 62, 35, level);
    plan.house('smithy', { x: x - 17, y: y + 5 }, Math.PI, level);
    plan.house('house', { x: x + 18, y: y + 7 }, Math.PI, level);
    plan.model('dray', { x: x - 11, y: y - 9 }, 0.24, level);
    plan.model('casks', { x: x + 20, y: y - 4 }, 0, level);
    for (const v of [-5, 0, 3, 6])
      plan.model('boards', { x, y: y + v }, 0, level);
  }
}

function northSide(plan: Layout) {
  depot(plan, -207, 137, Math.PI, true);
  depot(plan, -67, 137, Math.PI, false);
  plan.pave({ x: 46, y: 118 }, 71, 37, level);
  plan.house('inn', { x: 62, y: 140 }, 0, level);
  plan.house('firehouse', { x: 101, y: 136 }, 0, level);
  plan.model('dray', { x: 81, y: 145 }, -0.42, level);
  plan.model('casks', { x: 50, y: 144 }, 0, level);
  for (const x of [
    -145, -126, -14, 1, 16, 32, 205, 235, 315, 332, 363, 446, 464,
  ]) {
    plan.house(x % 2 ? 'house' : 'estate-house', { x, y: 145 }, 0, 0.031);
    plan.pave({ x: x - 1.6, y: 149 }, 3.2, 6, 0.041);
  }
  for (const x of [27, 43, 59, 454, 468])
    plan.house('double-rear', { x, y: 232 }, 0, 0.031);
  depot(plan, 372, 266, 0, true);
}

function homes(plan: Layout, west: number) {
  for (const x of [-278, -261, -153, -138, 91, 105, 189, 456, 469])
    plan.house('house', { x, y: 172 }, Math.PI, 0.031);
  for (const x of [-147, -130, -113, -96, -81, 77, 172, 261])
    plan.house('double-rear', { x, y: 258 }, Math.PI, 0.031);
  for (const [i, y] of [
    275, 296, 319, 344, 366, 389, 412, 439, 458,
  ].entries()) {
    plan.house(
      i % 3 ? 'double-rear' : 'estate-house',
      { x: west + 14, y },
      turn,
      0.028,
    );
  }
}

const clusters = (west: number) => [
  [-257, 137],
  [-154, 119],
  [-73, 103],
  [25, 122],
  [130, 116],
  [200, 121],
  [325, 124],
  [460, 124],
  [-251, 202],
  [-141, 201],
  [-36, 201],
  [58, 201],
  [107, 201],
  [221, 201],
  [321, 201],
  [455, 201],
  [-248, 294],
  [-156, 323],
  [-73, 304],
  [127, 294],
  [264, 299],
  [422, 310],
  [west + 23, 354],
  [west + 22, 389],
  [west + 24, 440],
];
function groves(plan: Layout, west: number) {
  clusters(west).forEach(([x, y], i) => {
    for (let j = 0; j < 6; j++) {
      const a = j * 2.39 + i;
      plan.plant(
        {
          x: x + Math.cos(a) * (4 + j * 1.6),
          y: y + Math.sin(a) * (y === 201 || y === 202 ? 2 : 3 + j * 0.68),
        },
        i + j,
        0.026,
        0.54 + 0.1 * (j % 4),
      );
    }
  });
}

export function portRoad(plan: Layout) {
  const q = plan.network.quay;
  if (!q) return;
  const west = q.start.x + 102;
  road(plan, west, q.start.y - 177);
  for (const [x, y] of [
    [-68, 180],
    [24, 180],
    [243, 180],
    [338, 180],
    [-204, 266],
    [126, 266],
  ]) {
    depot(plan, x, y, 0, x === 24 || x === 338 || x === -204);
  }
  for (const y of [244, 334, 424]) depot(plan, west - 21.5, y, turn, y === 334);
  northSide(plan);
  trades(plan);
  homes(plan, west);
  plan.items.push(
    { kind: 'gardenLane', lane: gardenLane() },
    { kind: 'courts', fronts, shops },
    { kind: 'woodlots', woods, paths: fieldPaths(q.start) },
    { kind: 'pastures', paddocks, stacks },
    { kind: 'farms', farms },
  );
  groves(plan, west);
}

function gardenLane(): GardenLane {
  const sides = [-284, -154, -116, 14, 86, 285, 309, 441];
  const trees: GardenLane['trees'] = [];
  for (let i = 0; i < 50; i++) {
    const x = -279 + i * 15 + 2 * Math.sin(i);
    if ([-124, 76, 293, ...sides].some((v) => Math.abs(v - x) < 5)) continue;
    trees.push({
      x,
      y: i % 3 ? 212 : 205,
      species: i % 3 ? 'maple' : 'beech',
      scale: i % 3 ? 0.48 : 0.72,
      yaw: i * 2.39,
    });
  }
  return { x: -292, y: 208, width: 769, sides, trees };
}
