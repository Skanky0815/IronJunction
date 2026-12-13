import { placeAssembly, point, transform } from '../modular/assembly';
import type { Part } from '../modular/assembly';
import { assemblyFaces } from '../modular/mesh';
import type { ModelLayer } from '../model-layer';
import { paintAssemblyFaces } from '../modular/drawing';
import type { GpuFace } from './gpu-faces';
import { poseAssembly } from './gpu-pose';

const placedDetails = (parts: Part[], yaw: number) =>
  placeAssembly({ id: 'detail', parts }, {}).map((p) => ({
    ...p,
    position: transform(p.position, point(), yaw),
    angle: p.angle + yaw,
  }));

export function paintDetails(
  g: ModelLayer,
  parts: Part[],
  yaw: number,
  bias = 0.004,
) {
  const options = { ordered: true, unlit: true, bias };
  if (!poseAssembly(g, placedDetails(parts, yaw), {}, options))
    paintAssemblyFaces(g, detailFaces(parts, yaw, bias), {});
}

export function detailFaces(
  parts: Part[],
  yaw: number,
  bias = 0.004,
): GpuFace[] {
  return placedDetails(parts, yaw)
    .flatMap((part) =>
      part.shapes.flatMap((shape) =>
        assemblyFaces([{ ...part, shapes: [shape] }]),
      ),
    )
    .map((face) => ({ ...face, unlit: true, bias }));
}
