import { ModelLayer } from './model-layer';
import type { Container } from './scene';
import { gpuActive } from './gpu/gpu-routing';
import { point, project, transform } from './modular/assembly';
import { g10SideProject } from './g10-side-view';
import { createSmlGpuWheels } from './sml-wheel-gpu';
import { SML_AXLES } from './sml-wheel-phase';

const motions = new WeakMap<
  Container,
  { phase: number; paint: (phase: number) => void }
>();

export function registerSmlMotion(
  object: Container,
  angle: number,
  side: boolean,
) {
  const spokes = new ModelLayer({ label: 'sml-wheel-spokes' });
  const paint =
    gpuActive() && !side
      ? createSmlGpuWheels(spokes)
      : (phase: number) => paintSpokes(spokes, angle, side, phase);
  object.addChild(spokes);
  motions.set(object, { phase: NaN, paint });
  updateSmlMotion(object, 0);
}

export function updateSmlMotion(object: Container, phase: number) {
  const moving = motions.get(object);
  if (!moving || moving.phase === phase) return false;
  moving.paint(phase);
  moving.phase = phase;
  return true;
}

function paintSpokes(
  g: ModelLayer,
  angle: number,
  side: boolean,
  phase: number,
) {
  g.clear();
  const p = (x: number, y: number, z: number) =>
    (side ? g10SideProject : project)(
      transform(point(x, y, z), point(), angle),
    );
  for (const x of SML_AXLES)
    for (const side of [-1, 1])
      for (let i = 0; i < 16; i++) {
        const a = phase + (i * Math.PI) / 8;
        const from = p(
          x + Math.cos(a) * 0.09,
          side * 0.75,
          0.5 + Math.sin(a) * 0.09,
        );
        const to = p(
          x + Math.cos(a) * 0.412,
          side * 0.75,
          0.5 + Math.sin(a) * 0.412,
        );
        g.ink.moveTo(from.x, from.y).lineTo(to.x, to.y);
      }
  g.ink.stroke({ color: 0x343b34, width: 0.054 });
}
