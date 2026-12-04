import { signalYawLabel } from './semaphore-model';
import { Container } from 'pixi.js';
import { gpuActive } from './gpu/gpu-routing';
import { createSemaphore } from './semaphore-drawing';
import type { MaterialPalette as Palette } from './coal-materials';
import { point } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import { createGpuModel } from './gpu/gpu-model';
import { placePlate, signalPlate } from './signal-plates';
import { semaphoreStructure, turnSignalParts } from './semaphore-model';
import { semaphoreMovingParts } from './semaphore-arms';
import type { MaterialPalette } from './coal-materials';

const facesOf = (parts: Parameters<typeof turnSignalParts>[0]) =>
  assemblyFaces(turnSignalParts(parts, 0));

export function createGpuSemaphore(
  arms: 1 | 2,
  id: string,
  materials: MaterialPalette = {},
  yaw = 0,
) {
  const root = new Container(),
    body = createGpuModel(materials),
    moving = createGpuModel(materials),
    plate = signalPlate(id, 0.007, 0x292e28);
  body.setFaces(facesOf(semaphoreStructure(arms)));
  root.addChild(body.root, moving.root, plate);
  root.label = `semaphore:${arms}:${signalYawLabel(yaw)}`;
  const paint = (angles: number[]) =>
    moving.setFaces(facesOf(semaphoreMovingParts(angles)));
  const view = (
    ground: { x: number; y: number },
    yaw: number,
    rotation: number,
  ) => {
    const changed = [
      body.place(ground.x, ground.y, yaw),
      moving.place(ground.x, ground.y, yaw),
    ].some(Boolean);
    placePlate(plate, point(0, 0.285, 1.48), yaw, rotation, 0.007);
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
