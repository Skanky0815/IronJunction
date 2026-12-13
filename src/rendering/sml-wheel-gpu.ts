import { Mesh } from './scene';
import type { ModelLayer } from './model-layer';
import { gpuTarget } from './gpu/gpu-routing';
import { keepVertexData } from './gpu/gpu-release';
import { detailFaces } from './gpu/gpu-details';
import { spokePart } from './wheel-spokes';
import { rotateSmlSpokes, SML_AXLES } from './sml-wheel-phase';

export function createSmlGpuWheels(g: ModelLayer) {
  const model = gpuTarget(g, {})!;
  model.setFaces(detailFaces([spokePart(SML_AXLES, 0, 0)], 0, 0.006));
  const buffers = model.root.children
    .filter((c) => c instanceof Mesh)
    .map((mesh) => {
      keepVertexData(mesh.geometry);
      const buffer = mesh.geometry.getBuffer('aPosition');
      const target = buffer.data as Float32Array;
      return { buffer, target, base: target.slice() };
    });
  return (phase: number) => {
    for (const { buffer, target, base } of buffers) {
      rotateSmlSpokes(base, target, phase);
      buffer.update();
    }
  };
}
