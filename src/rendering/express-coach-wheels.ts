import type { Container } from './scene';
import type { PlacedPart } from './modular/assembly';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import { gpuModelOf } from './gpu/gpu-routing';
export const expressIsAxle = (p: { id: string }) =>
  p.id.startsWith('express:axle:') ||
  (p.id.startsWith('express:bogie:') && p.id.includes(':axle:'));
export function expressWheelLayers(
  parent: Container,
  parts: PlacedPart[],
  palette: MaterialPalette,
) {
  const axles = parts.filter(expressIsAxle).map((part) => {
    const layer = coachLayer([part], palette, false);
    parent.addChild(layer);
    return { layer, x: part.position.x };
  });
  let phase = NaN;
  return (angle: number) => {
    if (angle === phase) return false;
    phase = angle;
    for (const { layer, x } of axles) gpuModelOf(layer)?.roll(angle, x, 0.5);
    return true;
  };
}
