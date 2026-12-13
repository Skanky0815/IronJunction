import { GRAVEL } from './bulk-surface';
import { gpuActive } from './gpu/gpu-routing';
import {
  createQuarryPlantSite,
  createQuarryHighFeed,
  createQuarryRoofOverlay,
  quarryPlantGround,
} from './quarry-plant-drawing';
import { Graphics, Container } from './scene';
import { ModelLayer } from './model-layer';
import { placedOverheadSilo } from './quarry-overhead-model';
import { overheadPart } from './quarry-overhead-model';
import { point, transform, project } from './modular/assembly';
import type { PlacedPart } from './modular/assembly';
import type { MaterialPalette } from './coal-materials';
import type { QuarryLoadingFrame } from './quarry-overhead-state';
import { paintAssemblyParts } from './modular/drawing';
import { box, surface } from './platform-primitives';
export function createOverheadSiloLayers(
  materials: MaterialPalette,
  angle: number,
  withPlant = false,
  ground = true,
  stock = true,
) {
  const parts = placedOverheadSilo(angle),
    rear = new Container(),
    front = new Container(),
    foreground = new Container();
  const supports = (near: boolean) =>
    parts.filter(
      (p) => p.id.includes(':supports:') && p.position.y >= 0 === near,
    );
  if (withPlant && ground) rear.addChild(quarryPlantGround(angle));
  if (withPlant)
    addPlantSite([rear, front, foreground], materials, angle, stock);
  paint(rear, supports(false), materials);
  paint(
    front,
    parts.filter((p) => !p.id.includes(':supports:')),
    materials,
  );
  paint(foreground, supports(true), materials);
  const layers = { rear, front, foreground };
  for (const [name, layer] of Object.entries(layers))
    layer.label = `scenery:quarry:overhead:${name}`;
  return layers;
}
export function createOverheadMotion(
  frame: QuarryLoadingFrame,
  materials: MaterialPalette,
  angle: number,
  allStock = false,
) {
  const layer = new Container();
  const shapes = [
    ...[-4.5, 0, 4.5].map((x) =>
      box(
        x - 0.43 + (x === 0 ? frame.gate * 0.9 : 0),
        -0.43,
        6.48,
        0.86,
        0.86,
        0.045,
        0x524d43,
        'iron',
      ),
    ),
    ...stockSurfaces(frame, allStock),
  ];
  const part = overheadPart('motion', shapes);
  paint(layer, [{ ...part, position: point(), angle }], materials);
  paint(layer, visibleHopperWalls(angle), materials);
  return layer;
}
function paint(
  layer: Container,
  parts: PlacedPart[],
  materials: MaterialPalette,
) {
  const g = new ModelLayer();
  paintAssemblyParts(g, parts, true, materials, true, false);
  layer.addChild(g);
}
export function createQuarryStream(
  frame: QuarryLoadingFrame,
  angle: number,
  target: { x: number; y: number },
) {
  const g = new Graphics(),
    outlet = project(transform(point(0, 0, 6.48), point(), angle));
  if (frame.flow <= 0) return g;
  for (let i = 0; i < 48; i++) {
    const fall = (frame.time * 2.1 + i / 48) % 1;
    if (i / 48 > frame.flow) continue;
    const spread = (((i * 37) % 17) / 17 - 0.5) * (0.15 + fall * 0.16);
    g.circle(
      outlet.x + (target.x - outlet.x) * fall + spread,
      outlet.y + (target.y - outlet.y) * fall,
      0.028 + (i % 3) * 0.009,
    ).fill(i % 2 ? 0xa2adb7 : 0x68737e);
  }
  return g;
}

function stockSurfaces(frame: QuarryLoadingFrame, allStock: boolean) {
  return [
    ...[-4.5, 0, 4.5].map((x) => {
      const z = 8 + (x === 0 || allStock ? frame.stock : 0.85) * 1.5;
      return surface(
        [
          point(x - 1.88, -2.05, z),
          point(x + 1.88, -2.05, z),
          point(x + 1.88, 2.05, z),
          point(x - 1.88, 2.05, z),
        ],
        GRAVEL.color,
        GRAVEL.material,
      );
    }),
  ];
}

function visibleHopperWalls(angle: number) {
  return placedOverheadSilo(angle)
    .filter((p) => p.id.includes(':hopper:'))
    .map((p) => ({
      ...p,
      shapes: gpuActive()
        ? p.shapes
        : [
            p.shapes[Math.cos(angle) >= 0 ? 1 : 0],
            ...(Math.abs(Math.sin(angle)) > 1e-6
              ? [p.shapes[Math.sin(angle) > 0 ? 3 : 2]]
              : []),
          ],
    }));
}

function addPlantSite(
  [rear, front, foreground]: Container[],
  materials: MaterialPalette,
  angle: number,
  stock: boolean,
) {
  foreground.addChild(
    createQuarryHighFeed(materials, angle),
    createQuarryRoofOverlay(materials, angle),
  );
  (Math.cos(angle) >= 0 ? rear : front).addChild(
    createQuarryPlantSite(materials, angle, stock),
  );
}
