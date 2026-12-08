import type { Part } from './modular/assembly';
import { Container, Graphics } from 'pixi.js';
import { flatText } from './lettering/lettering';
import { plateLegend } from './signal-plates';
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
export const SEMAPHORE_PLATE = point(0, 0.285, 1.48);
export const SEMAPHORE_PLATE_SCALE = 0.007;
function numberPlate(id: string, yaw: number) {
  const text = flatText(plateLegend(id, 0x292e28)),
    p = project(transform(SEMAPHORE_PLATE, point(), yaw));
  text.position.set(p.x, p.y);
  text.scale.set(SEMAPHORE_PLATE_SCALE);
  return text;
}
