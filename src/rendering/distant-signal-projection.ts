import { point, project, transform } from './modular/assembly';
import { assemblyFaces, litColor } from './modular/mesh';
import { paintedLight } from './modular/painted-finish';
import { turnSignalParts } from './semaphore-model';
import { distantLayers, distantLayerOrdered } from './distant-signal-parts';
import { distantFold } from './distant-signal-disc';
import { DISTANT_CENTER, DISTANT_DISC_Y } from './distant-signal-model';

export function distantHead(yaw: number, mirrored = false) {
  const p = project(
    transform(point(0, DISTANT_DISC_Y, DISTANT_CENTER), point(), yaw),
  );
  return { x: mirrored ? -p.x : p.x, y: p.y };
}

export function distantPolygons(clear: boolean, yaw: number) {
  return distantLayers(distantFold(clear, null)).flatMap((layer) => {
    const parts = turnSignalParts(layer, yaw);
    const faces = distantLayerOrdered(layer)
      ? parts.flatMap((p) =>
          p.shapes.flatMap((s) => assemblyFaces([{ ...p, shapes: [s] }])),
        )
      : assemblyFaces(parts);
    return faces.map((f) => ({
      points: f.points.flatMap((p) => {
        const q = project(p);
        return [q.x, q.y];
      }),
      color: litColor(f.color, paintedLight(f)),
      alpha: f.alpha,
    }));
  });
}
