import type { Network, Point } from '../shared/types';
import type { TerrainLayout } from './terrain/terrain-weights';
import { house } from './westhafen-neighbourhood';
import { TELEGRAPH, telegraphParts } from './telegraph-line';
import { point, placeAssembly } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import { createGpuModel } from './gpu/gpu-model';
import { createGpuStaticTemplate } from './gpu/gpu-static-template';
import { treeStudyMaterials } from './tree-study-materials';
import { treeFoliageTexture } from './tree-study-foliage';
import { placedTreeMap } from './tree-map-model';
import { createTreeModel } from './trees/tree-templates';
import type { WorldContext } from './world-view-types';
import { YARD_DEPTH } from '../test-levels/westhafen-layout';

type Belt = {
  areas: TerrainLayout['areas'];
  paths: TerrainLayout['paths'];
  trees: Point[];
};
const cottages = [-2020, -1440, 1840, 2540, 2880];
const species = ['maple', 'birch', 'beech', 'oak'] as const;
const lane = (x: number, side: number) =>
  side * (66 + 10 * Math.sin(x / 84) + 4 * Math.cos(x / 37));
const path = (points: Point[], width = 3.6) => ({
  kind: 'track' as const,
  width,
  points,
});

function verge(x: number, side: number, outer: boolean) {
  if (!outer) return side < 0 ? -32 : 73;
  if (side > 0) return 29 + 4 * Math.sin(x / 41);
  const distance = Math.min(...cottages.map((c) => Math.abs(x - c)));
  const margin = Math.min(1, Math.max(0, (85 - distance) / 50));
  return -26 - 19 * margin * margin * (3 - 2 * margin);
}

function plot(
  a: number,
  b: number,
  side: number,
  far: boolean,
  outer: boolean,
) {
  const edge = (x: number, back: boolean) => {
    const y = lane(x, side);
    if (far) return back ? side * (154 + 6 * Math.cos(x / 58)) : y + 5 * side;
    if (back) return y - 5 * side;
    const edgeY = verge(x, side, outer);
    return side < 0 ? Math.max(edgeY, y + 15) : edgeY;
  };
  const points = Array.from({ length: 10 }, (_, i) => a + ((b - a) * i) / 9);
  return [
    ...points.map((x) => ({ x, y: edge(x, false) })),
    ...points.reverse().map((x) => ({ x, y: edge(x, true) })),
  ];
}

function copse(belt: Belt, a: number, b: number, side: number, far: boolean) {
  const center = (a + b) / 2;
  const depth = far ? 35 : 13;
  const count = far ? 56 : 24;
  const axis = (x: number) => lane(x, side) + side * (far ? 45 : -24);
  const spot = (angle: number, r: number) => {
    const f =
      r * (0.88 + 0.09 * Math.sin(3 * angle + a) + 0.08 * Math.sin(5 * angle));
    const x = center + (Math.cos(angle) * f * (b - a)) / 2;
    const y = axis(x) + depth * f * Math.sin(angle);
    return { x, y: side * Math.max(26, Math.abs(y)) };
  };
  belt.areas.push({
    kind: 'forest',
    strength: 0.52,
    outline: Array.from({ length: 20 }, (_, i) => spot((i * Math.PI) / 10, 1)),
  });
  for (let j = 0; j < count; j++)
    belt.trees.push(spot(j * 2.4 + a, Math.sqrt((j + 0.25) / count)));
}

function parcels(
  belt: Belt,
  x: number,
  next: number,
  side: number,
  i: number,
  outer: boolean,
) {
  for (const far of [false, true]) {
    if (!far && !outer && side > 0) continue;
    const forest =
      outer &&
      (far || side > 0 || !cottages.some((c) => c > x - 60 && c < next + 60)) &&
      (i + (far ? 1 : 0)) % (x < 0 ? 3 : 4) === 0;
    if (forest) copse(belt, x + 7, next - 7, side, far);
    else
      belt.areas.push({
        kind: 'field',
        strength: 0.59 + 0.12 * ((i + (far ? 2 : 0)) % 4),
        outline: plot(x + 6, next - 6, side, far, outer),
      });
  }
}
function countryside(belt: Belt, start: number, end: number, side: number) {
  const road: Point[] = [];
  for (let x = start; x <= end; x += 8) road.push({ x, y: lane(x, side) });
  belt.paths.push(path(road, 4.2));
  for (let x = start, i = 0; x < end - 55; i++) {
    const next = Math.min(end, x + 107 + 32 * Math.sin(i * 3.7 + side));
    const outer = next < -1170 || x > 1650;
    const split = x + 3;
    belt.paths.push(
      path(
        [
          { x: split, y: verge(split, side, outer) },
          { x, y: lane(x, side) },
          { x: x - 3, y: side * 149 },
        ],
        3,
      ),
    );
    parcels(belt, x, next, side, i, outer);
    if (outer)
      for (let k = 14; k < next - x - 9; k += 17) {
        const u = x + k;
        belt.trees.push({
          x: u,
          y: lane(u, side) + side * (4 + 0.8 * Math.cos(u)),
        });
      }
    x = next;
  }
}

export function lineBelt(n: Network) {
  const belt: Belt = { areas: [], paths: [], trees: [] };
  const west = n.nodes.p1w.point.x + 12,
    east = n.nodes.p1e.point.x - 12;
  for (const side of [-1, 1]) {
    countryside(belt, west, side < 0 ? -249 : -903, side);
    countryside(belt, side < 0 ? 762 : 912, east, side);
  }
  serviceRoads(belt, west, east);
  return { ...belt, west, east };
}
function serviceRoads(belt: Belt, west: number, east: number) {
  for (const [a, b] of [
    [west, -785],
    [1485, east],
  ])
    belt.paths.push(
      path(
        [
          { x: a, y: -17 },
          { x: b, y: -17 },
        ],
        3,
      ),
    );
  for (const x of cottages) {
    belt.paths.push(
      path([
        { x: x - 32, y: -17 },
        { x: x - 32, y: lane(x - 32, -1) },
      ]),
    );
    for (const dx of [-28, -9, 10, 27]) belt.trees.push({ x: x + dx, y: -22 });
  }
}

function wires(ctx: WorldContext, a: number, b: number) {
  const line = Array.from(
    { length: Math.floor((b - a) / TELEGRAPH.spacing) + 1 },
    (_, i) => ({ x: a + i * TELEGRAPH.spacing, y: -6, angle: 0 }),
  );
  const model = createGpuModel(townPalette(ctx), YARD_DEPTH);
  model.setFaces(
    assemblyFaces(
      placeAssembly({ id: 'rural-telegraph', parts: telegraphParts(line) }, {}),
    ),
  );
  ctx.layers.scenery.addChild(model.root);
}
function townPalette(ctx: WorldContext) {
  return { ...ctx.artwork.coal, ...ctx.artwork.platform };
}

function highTree(i: number) {
  const kind = species[i % 4];
  const tree = placedTreeMap(0, kind, 0.72 + 0.1 * (i % 5), 'mid');
  const parts = tree.map((p) => ({
    ...p,
    position: point(
      p.position.x,
      p.position.y,
      p.position.z + YARD_DEPTH - 0.06,
    ),
  }));
  return createGpuStaticTemplate(assemblyFaces(parts), {
    ...treeStudyMaterials(),
    foliage: treeFoliageTexture(kind),
  });
}
export function lineScenery(
  ctx: WorldContext,
  belt: ReturnType<typeof lineBelt>,
) {
  const high = Array.from({ length: 12 }, (_, i) => highTree(i));
  belt.trees.forEach((p, i) => {
    if (p.y > 0) {
      ctx.layers.scenery.addChild(
        createTreeModel({
          ...p,
          species: species[i % 4],
          scale: 0.7 + (i % 5) * 0.1,
          yaw: i * 2.39,
          lod: 'mid',
        }),
      );
      return;
    }
    const model = high[i % high.length]();
    model.place(p.x, p.y, i * 2.39);
    model.root.position.set(p.x, p.y);
    ctx.layers.scenery.addChild(model.root);
  });
  lineBuildings(ctx, belt);
}
function lineBuildings(ctx: WorldContext, belt: ReturnType<typeof lineBelt>) {
  wires(ctx, belt.west, -785);
  wires(ctx, 1485, belt.east);
  const z = YARD_DEPTH + 0.02;
  for (const [i, x] of cottages.entries()) {
    house(ctx, i % 2 ? 'single-rear' : 'double-rear', { x, y: -24 }, 0, z);
    if (i !== 3)
      house(
        ctx,
        i === 1 ? 'house' : 'single-rear',
        { x: x - 18, y: -24 },
        0,
        z,
      );
    if (i !== 4)
      house(
        ctx,
        'barn',
        { x: x + 19, y: i % 2 ? -32 : -24 },
        i % 2 ? Math.PI / 2 : 0,
        z,
      );
  }
}
