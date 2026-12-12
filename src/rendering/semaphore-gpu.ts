import { signalYawLabel } from './semaphore-model';
import { Container } from 'pixi.js';
import { currentLift, gpuActive } from './gpu/gpu-routing';
import { createSemaphore } from './semaphore-drawing';
import type { MaterialPalette as Palette } from './coal-materials';
import { assemblyFaces } from './modular/mesh';
import { createGpuModel } from './gpu/gpu-model';
import { createPosedModel, posesEnabled } from './gpu/gpu-pose';
import { mastPlate } from './signal-plates';
import { createLettering } from './lettering/lettering';
import { semaphoreStructure, turnSignalParts } from './semaphore-model';
import { semaphoreMovingParts } from './semaphore-arms';
import type { MaterialPalette } from './coal-materials';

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
    body = createGpuModel(materials, currentLift()),
    moving = createGpuModel(materials, currentLift()),
    lettering = createLettering();
  const sign = mastPlate(id, false);
  body.setFaces(facesOf([...semaphoreStructure(arms), ...sign.parts]));
  root.addChild(body.root, moving.root);
  lettering.add(sign.legend, sign.spec);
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
