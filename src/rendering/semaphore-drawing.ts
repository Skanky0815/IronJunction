import type { Part } from './modular/assembly';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import { createLegends } from './lettering/lettering';
import { mastPlate } from './signal-plates';
import { paintAssemblyParts } from './modular/drawing';
import {
  semaphoreStructure,
  signalYawLabel,
  turnSignalParts,
} from './semaphore-model';
import type { SemaphoreAspect } from './semaphore-model';
import { semaphoreArmAngles, semaphoreMovingParts } from './semaphore-arms';
import type { MaterialPalette } from './coal-materials';
export function createSemaphore(
  arms: 1 | 2,
  yaw: number,
  materials: MaterialPalette = {},
  id = '',
) {
  const root = new Container(),
    body = new ModelLayer(),
    moving = new ModelLayer();
  const draw = semaphorePainter(yaw, materials);
  const plate = mastPlate(id, false, yaw);
  draw(body, [...semaphoreStructure(arms), ...plate.parts]);
  const paint = (angles: number[]) =>
    draw(moving, semaphoreMovingParts(angles));
  root.addChild(body, moving);
  const legends = createLegends(root);
  legends.add(plate.legend, plate.spec);
  legends.mount();
  root.label = `semaphore:${arms}:${signalYawLabel(yaw)}`;
  return { root, paint };
}
function semaphorePainter(yaw: number, materials: MaterialPalette) {
  return (g: ModelLayer, parts: Part[]) =>
    paintAssemblyParts(g, turnSignalParts(parts, yaw), true, materials, true);
}
export function createSemaphorePreview(
  arms: 1 | 2,
  aspect: SemaphoreAspect,
  elapsed: number | null,
  yaw: number,
  materials: MaterialPalette,
  designation: string,
) {
  const drawing = createSemaphore(arms, yaw, materials, designation);
  drawing.paint(semaphoreArmAngles(arms, aspect, elapsed));
  drawing.root.label += ':' + aspect;
  return drawing.root;
}
