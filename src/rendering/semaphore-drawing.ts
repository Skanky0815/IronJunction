import type { Part } from './modular/assembly';
import { Container, Graphics, Text } from 'pixi.js';
import { project, point, transform } from './modular/assembly';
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
  id = 'A',
) {
  const root = new Container(),
    body = new Graphics(),
    moving = new Graphics();
  const draw = semaphorePainter(yaw, materials);
  draw(body, semaphoreStructure(arms));
  const paint = (angles: number[]) =>
    draw(moving, semaphoreMovingParts(angles));
  root.addChild(body, moving, numberPlate(id, yaw));
  root.label = `semaphore:${arms}:${signalYawLabel(yaw)}`;
  return { root, paint };
}
function semaphorePainter(yaw: number, materials: MaterialPalette) {
  return (g: Graphics, parts: Part[]) =>
    paintAssemblyParts(g, turnSignalParts(parts, yaw), true, materials, true);
}
export function createSemaphorePreview(
  arms: 1 | 2,
  aspect: SemaphoreAspect,
  elapsed: number | null,
  yaw: number,
  materials: MaterialPalette,
) {
  const drawing = createSemaphore(arms, yaw, materials, arms === 1 ? 'A' : 'B');
  drawing.paint(semaphoreArmAngles(arms, aspect, elapsed));
  drawing.root.label += ':' + aspect;
  return drawing.root;
}
function numberPlate(id: string, yaw: number) {
  const text = new Text({
    text: id,
    style: {
      fontFamily: 'Arial, sans-serif',
      fontSize: 24,
      fontWeight: '600',
      fill: 0x292e28,
    },
  });
  const p = project(transform(point(0, 0.285, 1.48), point(), yaw));
  text.anchor.set(0.5);
  text.position.set(p.x, p.y);
  text.scale.set(0.007);
  return text;
}
