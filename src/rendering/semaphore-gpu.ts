import { signalYawLabel } from './semaphore-model';
import { Container } from 'pixi.js';
import { gpuActive } from './gpu/gpu-routing';
import { createSemaphore } from './semaphore-drawing';
import type { MaterialPalette as Palette } from './coal-materials';
import { HEIGHT_SLANT } from './modular/assembly';
import { SEMAPHORE_PLATE, SEMAPHORE_PLATE_SCALE } from './semaphore-drawing';
import { assemblyFaces } from './modular/mesh';
import { createGpuModel } from './gpu/gpu-model';
import { createPosedModel, posesEnabled } from './gpu/gpu-pose';
import { plateLegend } from './signal-plates';
import { createLettering, wallSpec } from './lettering/lettering';
import { semaphoreStructure, turnSignalParts } from './semaphore-model';
import { semaphoreMovingParts } from './semaphore-arms';
import type { MaterialPalette } from './coal-materials';

const PLATE_SPEC = wallSpec(
  SEMAPHORE_PLATE,
  0,
  1,
  SEMAPHORE_PLATE_SCALE,
  SEMAPHORE_PLATE_SCALE / HEIGHT_SLANT,
);
const facesOf = (parts: Parameters<typeof turnSignalParts>[0]) =>
  assemblyFaces(turnSignalParts(parts, 0));

function armPainter(
  root: Container,
  moving: ReturnType<typeof createGpuModel>,
) {
  const posed = posesEnabled() ? createPosedModel(moving) : null;
  root.once('destroyed', () => posed?.destroy());
  return (angles: number[]) =>
    posed
      ? posed.pose(turnSignalParts(semaphoreMovingParts(angles), 0))
      : moving.setFaces(facesOf(semaphoreMovingParts(angles)));
}

export function createGpuSemaphore(
  arms: 1 | 2,
  id: string,
  materials: MaterialPalette = {},
  yaw = 0,
) {
  const root = new Container(),
    body = createGpuModel(materials),
    moving = createGpuModel(materials),
    lettering = createLettering();
  body.setFaces(facesOf(semaphoreStructure(arms)));
  root.addChild(body.root, moving.root);
  lettering.add(plateLegend(id, 0x292e28), PLATE_SPEC);
  const plate = lettering.mount(root);
  root.label = `semaphore:${arms}:${signalYawLabel(yaw)}`;
  const paint = armPainter(root, moving);
  const view = (ground: { x: number; y: number }, yaw: number) => {
    const changed = [
      body.place(ground.x, ground.y, yaw),
      moving.place(ground.x, ground.y, yaw),
      plate.place(ground.x, ground.y, yaw),
    ].some(Boolean);
    root.label = `semaphore:${arms}:${signalYawLabel(yaw)}`;
    return changed;
  };
  return { root, paint, view };
}

export function createMapSemaphore(
  arms: 1 | 2,
  id: string,
  yaw: number,
  materials: Palette = {},
) {
  if (gpuActive()) return createGpuSemaphore(arms, id, materials, yaw);
  const flat = createSemaphore(arms, yaw, materials, id);
  return { ...flat, view: () => false };
}
