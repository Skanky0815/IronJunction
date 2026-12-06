import { point, transform } from './modular/assembly';
import { gpuActive } from './gpu/gpu-routing';
import type { Container } from 'pixi.js';
import type { PlacedPart } from './modular/assembly';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import { gpuModelOf } from './gpu/gpu-routing';
export const pw4IsAxle = (p: { id: string }) =>
  p.id.startsWith('pw4:bogie:') && p.id.includes(':axle:');
export function pw4WheelLayers(
  parent: Container,
  parts: PlacedPart[],
  palette: MaterialPalette,
  side = false,
) {
  const axles = parts.filter(pw4IsAxle).map((part) => {
    const rotated = !side && gpuActive();
    const local = rotated
      ? {
          ...part,
          position: transform(part.position, point(), -part.angle),
          angle: 0,
        }
      : part;
    const layer = coachLayer([local], palette, side);
    if (rotated) gpuModelOf(layer)?.place(0, 0, part.angle);
    parent.addChild(layer);
    return { layer, x: local.position.x };
  });
  let phase = NaN;
  return (angle: number) => {
    if (angle === phase) return false;
    phase = angle;
    for (const { layer, x } of axles) gpuModelOf(layer)?.roll(angle, x, 0.5);
    return true;
  };
}
