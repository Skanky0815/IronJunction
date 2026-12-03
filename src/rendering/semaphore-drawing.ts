import type { Part } from './modular/assembly';
import type { WingSide } from './semaphore-handedness';
import { Container, Graphics, Text } from 'pixi.js';
import { project, point, transform } from './modular/assembly';
import { paintAssemblyParts } from './modular/drawing';
import { semaphoreStructure, turnSignalParts } from './semaphore-model';
import type { SemaphoreAspect } from './semaphore-model';
import { semaphoreArmAngles, semaphoreMovingParts } from './semaphore-arms';
import type { MaterialPalette } from './coal-materials';
export function createSemaphore(
  arms: 1 | 2,
  yaw: number,
  mirrored: boolean,
  materials: MaterialPalette = {},
  id = 'A',
  wingSide: WingSide = 1,
) {
  const root = new Container(),
    body = new Graphics(),
    moving = new Graphics();
  const draw = semaphorePainter(yaw, wingSide, materials);
  draw(body, semaphoreStructure(arms));
  const paint = (angles: number[]) =>
    draw(moving, semaphoreMovingParts(angles));
  root.addChild(body, moving, numberPlate(id, yaw, mirrored));
  root.scale.x = mirrored ? -1 : 1;
  root.label = `semaphore:${arms}:${mirrored ? 'mirrored' : 'normal'}`;
  return { root, paint };
}
function semaphorePainter(
  yaw: number,
  wingSide: WingSide,
  materials: MaterialPalette,
) {
  return (g: Graphics, parts: Part[]) =>
    paintAssemblyParts(
      g,
      turnSignalParts(parts, yaw, wingSide),
      true,
      materials,
      true,
    );
}
export function createSemaphorePreview(
  arms: 1 | 2,
  aspect: SemaphoreAspect,
  elapsed: number | null,
  yaw: number,
  mirrored: boolean,
  materials: MaterialPalette,
) {
  const drawing = createSemaphore(
    arms,
    yaw,
    mirrored,
    materials,
    arms === 1 ? 'A' : 'B',
  );
  drawing.paint(semaphoreArmAngles(arms, aspect, elapsed));
  drawing.root.label += ':' + aspect;
  return drawing.root;
}
function numberPlate(id: string, yaw: number, mirrored: boolean) {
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
  text.scale.set((mirrored ? -1 : 1) * 0.007, 0.007);
  return text;
}
