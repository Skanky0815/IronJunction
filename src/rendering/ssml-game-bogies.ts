import { type Container } from './scene';
import { ModelLayer } from './model-layer';
import type { PlacedPart } from './modular/assembly';
import type { MaterialPalette } from './coal-materials';
import { omkLayer } from './omk-paint';
import { gpuModelOf } from './gpu/gpu-routing';
import type { ssmlTrackPose } from './ssml-vehicle';
import { SSML } from './ssml-spec';
export function ssmlGameBogies(
  object: Container,
  parts: PlacedPart[],
  palette: MaterialPalette,
) {
  return [-1, 1].map((end) => {
    const group = parts.filter((p) => p.id.startsWith('ssml:bogie:' + end));
    const fixed = omkLayer(
      group.filter((p) => !p.id.includes(':wheel-spokes:')),
      palette,
      false,
    );
    const wheels = group
      .filter((p) => p.id.includes(':wheel-spokes:'))
      .map((part) => {
        const layer = omkLayer([part], palette, false);
        fixed.addChild(layer);
        return { layer, x: part.position.x };
      });
    object.addChild(fixed);
    return { end, fixed, wheels, phase: NaN };
  });
}
type Bogies = ReturnType<typeof ssmlGameBogies>;
export function placeSsmlBogies(
  bogies: Bogies,
  pose: ReturnType<typeof ssmlTrackPose>,
) {
  for (const b of bogies) {
    const at = b.end > 0 ? pose.front : pose.rear;
    for (const layer of [b.fixed, ...b.fixed.children])
      if (layer instanceof ModelLayer) gpuModelOf(layer)?.place(0, 0, at.angle);
    b.fixed.position.set(
      at.x - pose.x - Math.cos(at.angle) * b.end * SSML.pivot,
      at.y - pose.y - Math.sin(at.angle) * b.end * SSML.pivot,
    );
  }
}
export function rollSsmlBogies(bogies: Bogies, phase: number) {
  let changed = false;
  for (const b of bogies) {
    if (b.phase === phase) continue;
    b.phase = phase;
    for (const w of b.wheels)
      gpuModelOf(w.layer)?.roll(phase, w.x, SSML.wheelRadius);
    changed = true;
  }
  return changed;
}
