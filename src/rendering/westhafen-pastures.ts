import { createGpuStaticTemplate } from './gpu/gpu-static-template';
import { placeAssembly, point, type Part } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import { withDetail } from './modular/shape-detail';
import { box, tube } from './platform-primitives';
import { pastureObject, type PastureKind } from './village-livestock';
import { townMaterials } from './world-view-town-houses';
import type { WorldContext } from './world-view-types';
import type { TerrainLayout } from './terrain/terrain-weights';

const paddocks = [
  [-60, 291, 12, 25],
  [302, 289, 23, 26],
  [361, 290, 24, 24],
  [610, 245, 16, 30],
];
export function grassPlots(): TerrainLayout['areas'] {
  return paddocks.map(([x, y, w, d]) => ({
    kind: 'meadow',
    outline: [
      { x: x - 1, y: y - 1 },
      { x: x + w + 1, y: y - 1 },
      { x: x + w + 1, y: y + d + 1 },
      { x: x - 1, y: y + d + 1 },
    ],
  }));
}

function rail(
  x: number,
  y: number,
  length: number,
  angle: number,
  gate = false,
): Part {
  const shapes = boards(length, gate);
  return {
    id: 'rail',
    origin: point(x, y),
    yaw: angle,
    shapes: gate
      ? [
          ...shapes,
          tube(
            point(0, 0, 0.47),
            point(length, 0, 1.18),
            0.065,
            0x886341,
            'platformWood',
          ),
        ]
      : shapes,
  };
}

function boards(length: number, gate: boolean) {
  const count = gate ? 1 : Math.ceil(length / 2.65);
  const shapes = Array.from({ length: count + 1 }, (_, i) =>
    box(
      (length * i) / count - 0.07,
      -0.07,
      0,
      0.14,
      0.14,
      1.35,
      0x765838,
      'platformWeatheredWood',
    ),
  );
  for (const z of [0.47, 1.09])
    shapes.push(
      box(0, -0.045, z, length, 0.09, 0.13, 0x927351, 'platformWeatheredWood'),
    );
  return shapes;
}
function fence(w: number, d: number) {
  const a = w / 2 - 1.6;
  return [
    rail(0, 0, a, 0),
    rail(a, 0, 3.2, 0, true),
    rail(a + 3.2, 0, a, 0),
    rail(0, d, w, 0),
    rail(0, 0, d, Math.PI / 2),
    rail(w, 0, d, Math.PI / 2),
  ];
}

function stock(w: number, d: number, i: number) {
  const kind: PastureKind = i % 2 ? 'pasture-horse' : 'pasture-cow';
  const herd =
    i % 2
      ? [
          [0.29, 0.29, 0.45],
          [0.63, 0.43, 2.1],
          [0.39, 0.73, -1.23],
        ]
      : [
          [0.23, 0.32, 1.5],
          [0.55, 0.29, -0.38],
          [0.74, 0.56, 2.8],
          [0.31, 0.64, -0.84],
          [0.58, 0.78, 1.9],
        ];
  return herd.map(([u, v, yaw], j) => ({
    ...pastureObject(kind, j + i),
    origin: point(w * u, d * v),
    yaw: yaw + i * 0.5,
  }));
}

function group(ctx: WorldContext, x: number, y: number, pieces: Part[]) {
  const parts = pieces.map((p, i) => ({ ...p, id: p.id + i }));
  const placed = placeAssembly({ id: 'pasture', parts }, {});
  const model = createGpuStaticTemplate(
    withDetail('building', () => assemblyFaces(placed)),
    townMaterials(ctx),
  )();
  model.place(x, y, 0);
  model.root.position.set(x, y);
  ctx.layers.scenery.addChild(model.root);
}

export function drawPastures(ctx: WorldContext) {
  paddocks.forEach(([x, y, w, d], i) =>
    group(ctx, x, y, [...fence(w, d), ...stock(w, d, i)]),
  );
  for (const [x, y, n] of [
    [-114, 301, 3],
    [15, 312, 2],
    [199, 297, 3],
    [286, 300, 2],
    [394, 300, 3],
    [454, 314, 2],
    [569, 265, 2],
    [658, 256, 3],
  ]) {
    group(
      ctx,
      x,
      y,
      Array.from({ length: n }, (_, i) => ({
        ...pastureObject('haystack'),
        origin: point(i * 4.8, i === 1 ? 2.9 : -1),
        yaw: i * 1.35,
      })),
    );
  }
}
