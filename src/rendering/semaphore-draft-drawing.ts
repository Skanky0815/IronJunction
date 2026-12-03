import { Container, Graphics, Text } from 'pixi.js';
import { project, point, transform } from './modular/assembly';
import { paintAssemblyParts } from './modular/drawing';
import { semaphoreStructure, turnSignalParts } from './semaphore-draft-model';
import type { SemaphoreAspect } from './semaphore-draft-model';
import {
  semaphoreArmAngles,
  semaphoreMovingParts,
} from './semaphore-draft-arms';
import type { MaterialPalette } from './coal-materials';
export function createSemaphoreDraft(
  arms: 1 | 2,
  aspect: SemaphoreAspect,
  elapsed: number | null,
  yaw: number,
  mirrored: boolean,
  materials: MaterialPalette,
) {
  const root = new Container(),
    body = new Graphics(),
    moving = new Graphics();
  const angles = semaphoreArmAngles(arms, aspect, elapsed);
  paintAssemblyParts(
    body,
    turnSignalParts(semaphoreStructure(arms), yaw),
    true,
    materials,
    true,
  );
  paintAssemblyParts(
    moving,
    turnSignalParts(semaphoreMovingParts(angles), yaw),
    true,
    materials,
    true,
  );
  root.addChild(body, moving, numberPlate(arms, yaw, mirrored));
  root.scale.x = mirrored ? -1 : 1;
  root.label = `semaphore-draft:${arms}:${mirrored ? 'mirrored' : 'normal'}:${aspect}`;
  return root;
}
function numberPlate(arms: number, yaw: number, mirrored: boolean) {
  const text = new Text({
    text: arms === 1 ? 'A' : 'B',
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
