import type { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import type { PlacedPart } from './modular/assembly';
import { coachRotatedSpokes } from './compartment-coach-motion';
import { paintCoachLayer } from './compartment-coach-paint';
import { paintDetails } from './gpu/gpu-details';
import { gpuActive } from './gpu/gpu-routing';
import { spokePart } from './wheel-spokes';
import { placedPw3Parts } from './pw3-model';

export const pw3SpokesPart = (p: PlacedPart) =>
  p.id.startsWith('pw3:wheel-spokes:');

export const PW3_AXLES = [
  ...new Set(
    placedPw3Parts(0)
      .filter(pw3SpokesPart)
      .map((p) => Math.round(p.position.x * 1000) / 1000),
  ),
];

export type Pw3Wheels = {
  graphics: ModelLayer;
  parts: PlacedPart[];
  palette: MaterialPalette;
  angle: number;
  side: boolean;
};

export function paintPw3Wheels(w: Pw3Wheels, phase: number) {
  if (gpuActive() && !w.side) {
    const part = spokePart(PW3_AXLES, phase, 0);
    paintDetails(w.graphics, [part], w.angle, 0.006);
    return;
  }
  w.graphics.clear();
  paintCoachLayer(
    w.graphics,
    coachRotatedSpokes(w.parts, phase, pw3SpokesPart),
    w.palette,
    w.side,
  );
}
