import { omkLayer } from './omk-paint';
import { gpuModelOf } from './gpu/gpu-routing';
import { placedPfw } from './pfw-model';
import { pfwMovingPart } from './pfw-gear';
import type { MaterialPalette } from './coal-materials';
import type { Container } from 'pixi.js';
export function pfwMoving(object: Container, palette: MaterialPalette) {
  const layers = placedPfw()
    .filter((p) => pfwMovingPart(p.id))
    .map((part) => {
      const layer = omkLayer([part], palette, false);
      object.addChild(layer);
      return { layer, x: part.position.x };
    });
  return { layers, phase: NaN, yaw: NaN };
}
export function movePfw(
  moving: ReturnType<typeof pfwMoving>,
  yaw: number,
  phase: number,
) {
  if (moving.phase === phase && moving.yaw === yaw) return false;
  Object.assign(moving, { phase, yaw });
  for (const p of moving.layers) {
    const model = gpuModelOf(p.layer);
    model?.place(0, 0, yaw);
    model?.roll(phase, p.x, 0.5);
  }
  return true;
}
