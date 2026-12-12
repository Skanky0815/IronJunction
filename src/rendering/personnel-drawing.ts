import type { MaterialPalette } from './coal-materials';
import { Container, Graphics, Mesh } from 'pixi.js';
import { paintAssemblyParts } from './modular/drawing';
import { gpuModelOf } from './gpu/gpu-routing';
import { point, transform } from './modular/assembly';
import type { PlacedPart } from './modular/assembly';
export function personnelDrawing(
  parts: PlacedPart[],
  angle: number,
  vehicleId: string,
  materials: MaterialPalette = {},
) {
  const object = new Container({ label: vehicleId }),
    drawing = new Graphics();
  paintAssemblyParts(
    drawing,
    parts.map((p) => ({
      ...p,
      position: transform(p.position, point(), angle),
      angle: p.angle + angle,
    })),
    true,
    materials,
    true,
    false,
  );
  releaseGeometryWith(drawing);
  object.addChild(drawing);
  return object;
}

function releaseGeometryWith(drawing: Graphics) {
  const geometries = gpuModelOf(drawing)
    ?.root.children.filter((child): child is Mesh => child instanceof Mesh)
    .map((child) => child.geometry);
  drawing.once('destroyed', () => {
    for (const geometry of geometries ?? []) geometry.destroy();
  });
}
