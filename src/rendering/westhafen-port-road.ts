import { drawFarms } from './westhafen-farms';
import { portCourts } from './westhafen-courts';
import { plantWoods } from './westhafen-fields';
import type { WorldContext } from './world-view-types';
import type { Point } from '../shared/types';
import type { WesthafenModel } from './westhafen-drawing';
import { house } from './westhafen-neighbourhood';
import { addStreetLamps } from './world-view-lamps';
import { townMaterials } from './world-view-town-houses';

type Site = (
  ctx: WorldContext,
  kind: WesthafenModel,
  p: Point,
  yaw: number,
  z: number,
) => void;
type Pave = (
  ctx: WorldContext,
  p: Point,
  w: number,
  d: number,
  z: number,
) => void;
type Plant = (
  ctx: WorldContext,
  p: Point,
  i: number,
  z: number,
  size: number,
) => void;
const level = 0.052;
const turn = Math.PI / 2;

function road(ctx: WorldContext, pave: Pave, west: number, end: number) {
  const strip = (x: number, y: number, w: number, d: number) =>
    pave(ctx, { x, y }, w, d, 0.044);
  strip(west - 3.5, 155, 487 - west, 7);
  for (const x of [221, 349, 480])
    strip(x - 3.15, 105, x === 480 ? 6.65 : 6.3, 50);
  strip(west - 3.5, 162, 7, end - 162);
  strip(west + 3.5, 242, 480 - west, 6);
  for (const x of [-124, 76, 293, 480]) strip(x - 3, 162, 6, 80);
  const lamps = Array.from({ length: 20 }, (_, i) => ({
    x: -276 + i * 39,
    y: i % 2 ? 154 : 163,
  })).filter((p) =>
    [-124, 76, 221, 293, 349, 480].every((x) => Math.abs(p.x - x) > 5),
  );
  for (let y = 182; y < end - 10; y += 36) lamps.push({ x: west + 4.4, y });
  addStreetLamps(ctx, townMaterials(ctx), lamps);
}

function depot(
  ctx: WorldContext,
  site: Site,
  pave: Pave,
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
  pave(ctx, { x: x - w / 2, y: y - d / 2 }, w, d, level);
  site(ctx, timber ? 'shelter' : 'warehouse', at(0, 7), angle, level);
  for (const u of [-31, -22, -13, 4, 13, 22, 31]) {
    const kind = timber ? 'boards' : u % 2 ? 'casks' : 'cargo';
    site(ctx, kind, at(u, -5), angle, level);
    if (timber || u % 2) site(ctx, kind, at(u, -8), angle, level);
    if (timber && u % 2) site(ctx, 'boards', at(u, -5), angle, level + 1.21);
    if (timber && Math.abs(u) < 22)
      site(ctx, 'cargo', at(u, 7), angle, level + 0.8);
  }
  site(ctx, 'dray', at(-6, -12), angle + 0.14, level);
  site(ctx, 'dray', at(30, 3), angle + turn, level);
  site(ctx, 'handlers', at(15, -9), angle, level);
  site(ctx, 'wharfLamp', at(-36, -14), angle, level);
}

function trades(ctx: WorldContext, site: Site, pave: Pave) {
  for (const [x, y] of [
    [-208, 180],
    [147, 180],
    [411, 180],
    [-38, 266],
    [213, 266],
  ]) {
    pave(ctx, { x: x - 31, y: y - 18 }, 62, 35, level);
    house(ctx, 'smithy', { x: x - 17, y: y + 5 }, Math.PI, level);
    house(ctx, 'house', { x: x + 18, y: y + 7 }, Math.PI, level);
    site(ctx, 'dray', { x: x - 11, y: y - 9 }, 0.24, level);
    site(ctx, 'casks', { x: x + 20, y: y - 4 }, 0, level);
    for (const v of [-5, 0, 3, 6])
      site(ctx, 'boards', { x, y: y + v }, 0, level);
  }
}

function northSide(ctx: WorldContext, site: Site, pave: Pave) {
  depot(ctx, site, pave, -207, 137, Math.PI, true);
  depot(ctx, site, pave, -67, 137, Math.PI, false);
  pave(ctx, { x: 46, y: 118 }, 71, 37, level);
  house(ctx, 'inn', { x: 62, y: 140 }, 0, level);
  house(ctx, 'firehouse', { x: 101, y: 136 }, 0, level);
  site(ctx, 'dray', { x: 81, y: 145 }, -0.42, level);
  site(ctx, 'casks', { x: 50, y: 144 }, 0, level);
  for (const x of [
    -145, -126, -14, 1, 16, 32, 205, 235, 315, 332, 363, 446, 464,
  ]) {
    house(ctx, x % 2 ? 'house' : 'estate-house', { x, y: 145 }, 0, 0.031);
    pave(ctx, { x: x - 1.6, y: 149 }, 3.2, 6, 0.041);
  }
  for (const x of [27, 43, 59, 454, 468])
    house(ctx, 'double-rear', { x, y: 232 }, 0, 0.031);
  depot(ctx, site, pave, 372, 266, 0, true);
}

function homes(ctx: WorldContext, west: number) {
  for (const x of [-278, -261, -153, -138, 91, 105, 189, 456, 469])
    house(ctx, 'house', { x, y: 172 }, Math.PI, 0.031);
  for (const x of [-147, -130, -113, -96, -81, 77, 172, 261])
    house(ctx, 'double-rear', { x, y: 258 }, Math.PI, 0.031);
  for (const [i, y] of [
    275, 296, 319, 344, 366, 389, 412, 439, 458,
  ].entries()) {
    house(
      ctx,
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
function groves(ctx: WorldContext, plant: Plant, west: number) {
  clusters(west).forEach(([x, y], i) => {
    for (let j = 0; j < 6; j++) {
      const a = j * 2.39 + i;
      plant(
        ctx,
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

export function portRoad(
  ctx: WorldContext,
  site: Site,
  pave: Pave,
  plant: Plant,
) {
  const q = ctx.network.quay;
  if (!q) return;
  const west = q.start.x + 102;
  road(ctx, pave, west, q.start.y - 177);
  for (const [x, y] of [
    [-68, 180],
    [24, 180],
    [243, 180],
    [338, 180],
    [-204, 266],
    [126, 266],
  ]) {
    depot(ctx, site, pave, x, y, 0, x === 24 || x === 338 || x === -204);
  }
  for (const y of [244, 334, 424])
    depot(ctx, site, pave, west - 21.5, y, turn, y === 334);
  northSide(ctx, site, pave);
  trades(ctx, site, pave);
  homes(ctx, west);
  portCourts(ctx);
  plantWoods(ctx);
  drawFarms(ctx);
  groves(ctx, plant, west);
}
