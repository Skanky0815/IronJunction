import { placeAssembly, point, transform } from '../modular/assembly';
import type { Part } from '../modular/assembly';
import { assemblyFaces } from '../modular/mesh';
import type { GpuFace } from './gpu-faces';

export function detailFaces(
  parts: Part[],
  yaw: number,
  bias = 0.004,
): GpuFace[] {
  return placeAssembly({ id: 'detail', parts }, {})
    .map((p) => ({
      ...p,
      position: transform(p.position, point(), yaw),
      angle: p.angle + yaw,
    }))
    .flatMap((part) =>
      part.shapes.flatMap((shape) =>
        assemblyFaces([{ ...part, shapes: [shape] }]),
      ),
    )
    .map((face) => ({ ...face, unlit: true, bias }));
}
