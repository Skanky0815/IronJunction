import type { GardenRow } from '../levels/scenery';
import { workerVegetableBed } from './worker-garden-plants';
import { leafQuad } from './tree-map-model';
import { understoryTexture } from './tree-study-understory';
import { treeFoliageTexture } from './tree-study-foliage';
import { taperedBranch } from './tree-study-branches';
import { createGpuStaticTemplate } from './gpu/gpu-static-template';
import { placeAssembly, point, type Vec3, type Part } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import { withDetail } from './modular/shape-detail';
import { tube } from './platform-primitives';
import { workerGarden } from './worker-garden-model';
import { workerFence } from './worker-garden-fence';
import { pumpPart } from './village-furniture';
import { townMaterials } from './world-view-town-houses';
import type { WorldContext } from './world-view-types';
import type { Point } from '../shared/types';

function crown(p: Vec3, size: number, angle: number) {
  return [
    leafQuad(p, point(1, 0, 0.28), size, 0.89, angle),
    leafQuad(p, point(0, 1, -0.2), size, 0.96, angle + 1),
    leafQuad(p, point(0.18, 0.1, 1), size, 1.04, angle + 2),
  ];
}

function apple(p: Vec3, seed: number) {
  const fruit = point(p.x * 1.35, p.y * 1.35, p.z - 0.27);
  return tube(
    fruit,
    point(fruit.x, fruit.y, fruit.z + 0.09),
    0.055,
    seed % 2 ? 0xb94124 : 0xd9ad46,
  );
}

function fruitTree(parent: string, x: number, y: number, seed: number): Part {
  const h = 1.25 + 0.12 * (seed % 4);
  const fork = point(0.09, 0, h);
  const shapes = taperedBranch(
    [point(0, 0, -0.05), point(-0.06, 0, h * 0.6), fork, point(0, 0, h + 1.4)],
    0.115,
    6,
  );
  shapes.push(...crown(point(0, 0, h + 1.42), 2.2, seed));
  for (let j = 0; j < 7; j++) {
    const a = j * 2.4 + seed;
    const r = 0.88 + 0.2 * Math.cos(j);
    const p = point(
      Math.cos(a) * r,
      Math.sin(a) * r,
      h + 0.79 + 0.3 * Math.sin(j * 3.7),
    );
    shapes.push(
      ...taperedBranch(
        [fork, point(p.x * 0.69, p.y * 0.69, h + 0.28), p],
        0.057,
        4,
      ),
    );
    shapes.push(...crown(p, 1.84, a));
    shapes.push(apple(p, seed));
  }
  return { id: parent + ':fruit' + seed, parent, origin: point(x, y), shapes };
}

export { fruitTree };

function hedge(parent: string, x: number, seed: number): Part {
  const start = seed % 2 ? 0.65 : 2.55;
  const shapes = Array.from({ length: 10 }, (_, i) => {
    const a = seed + i * 2.39;
    const y = start + i * 0.72;
    const p = point(Math.sin(a) * 0.1, y, 0.75 + 0.14 * Math.sin(a));
    return [
      tube(point(0, y), p, 0.037, 0x645439),
      ...crown(p, 1.64, a),
      ...crown(point(0, y, 0.36), 1.26, a + 1),
    ];
  }).flat();
  return { id: parent + ':hedge', parent, origin: point(x, 0), shapes };
}

function planting(id: string, width: number, n: number) {
  const parts: Part[] = [];
  const side = width * 0.27;
  if (n % 3 !== 0) parts.push(hedge(id, width / 2, n));
  if ([1, 3, 7, 9].includes(n)) parts.push(fruitTree(id, -side, 3, n));
  else
    parts.push(workerVegetableBed(id + ':early', id, -side, 2.4, n % 2 === 0));
  if ([0, 2, 4, 6, 9, 10].includes(n))
    parts.push(fruitTree(id, -side, 8.35, n + 3));
  if ([1, 5, 8, 11].includes(n)) parts.push(fruitTree(id, side, 8.2, n + 2));
  if (n !== 9 && n !== 3) {
    const bed = workerVegetableBed(id + ':late', id, -side, 5.25, n % 2 !== 0);
    parts.push({ ...bed, yaw: n % 3 === 1 ? Math.PI / 2 : 0 });
  }
  if ([0, 4, 6, 10].includes(n)) {
    const bed = workerVegetableBed(id + ':extra', id, side, 2.4, false);
    parts.push({ ...bed, yaw: Math.PI / 2 });
  }
  return parts;
}

function plot(n: number, width: number, center: number) {
  const id = 'plot' + n;
  const rear = [1, 3, 5, 8, 9, 11].includes(n);
  const parts = workerGarden(id, center, 0, width)
    .filter(
      (p) =>
        !(n % 3 && p.id.endsWith(':fence:east')) &&
        (!p.id.endsWith(':laundry') || [2, 3, 6, 10].includes(n)) &&
        (!p.id.includes(':bed:') || p.id.endsWith(':bed:1:1')),
    )
    .map((p) => {
      if (p.id === id) return { ...p, shapes: p.shapes.slice(1, rear ? 3 : 4) };
      if (p.id === id + ':shed')
        return {
          ...p,
          origin: point(width * 0.26, rear ? 1.38 : 8.77),
          yaw: rear ? 0 : Math.PI,
        };
      if (rear && p.id === id + ':barrel')
        return { ...p, origin: point(width * 0.43, 3.2) };
      return p;
    });
  return [
    ...parts,
    workerFence(id + ':back', id, -width / 2, 0, width),
    ...planting(id, width, n),
  ];
}

function gardenRow(
  ctx: WorldContext,
  row: number,
  { widths, z: base }: GardenRow,
) {
  let edge = 3.2;
  const parts: Part[] = [
    { id: 'house', origin: point(0, 0, base), shapes: [] },
    ...widths.flatMap((width, i) => {
      edge -= width;
      return plot(row * 3 + i, width, edge + width / 2);
    }),
    { ...pumpPart('house'), origin: point(-25.6, 6) },
  ];
  const placed = placeAssembly({ id: 'allotments', parts }, {});
  return createGpuStaticTemplate(
    withDetail('building', () => assemblyFaces(placed)),
    {
      ...townMaterials(ctx),
      foliage: understoryTexture('hazel') ?? treeFoliageTexture('beech'),
    },
  );
}

type Plant = (
  ctx: WorldContext,
  p: Point,
  i: number,
  z: number,
  size: number,
) => void;
export function drawAllotments(
  ctx: WorldContext,
  plant: Plant,
  rows: GardenRow[],
) {
  rows.forEach(({ x, y, z: base }, i) => {
    const model = gardenRow(ctx, i, rows[i])();
    model.place(x, y, Math.PI);
    model.root.position.set(x, y);
    model.root.label = 'scenery:westhafen:allotments';
    ctx.layers.scenery.addChild(model.root);
    plant(ctx, { x: x + 24.7, y: y - 2.1 }, i + 1, base, 0.49);
    plant(ctx, { x: x + 27.1, y: y - 8.5 }, i + 3, base, 0.39);
  });
}
