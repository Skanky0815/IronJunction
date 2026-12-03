import { placeAssembly } from './modular/assembly';
import type { Part } from './modular/assembly';
import { assemblyFaces, litColor } from './modular/mesh';
import { paintedLight } from './modular/painted-finish';
import { semaphoreStructure } from './semaphore-model';
import type { SemaphoreAspect } from './semaphore-model';
import { semaphoreMovingParts, semaphoreArmAngles } from './semaphore-arms';
import { distantLayers, distantLayerOrdered } from './distant-signal-parts';
import { distantFold } from './distant-signal-disc';
import { groundSignalAssembly, groundSignalFace } from './ground-signal-model';
import type { GroundSignalVariant } from './ground-signal-model';

export type HandbookSignal = {
  kind: 'semaphore' | 'distant' | 'ground';
  arms?: 1 | 2;
  aspect?: SemaphoreAspect;
  clear?: boolean;
  variant?: GroundSignalVariant;
};
export function handbookSignalPolygons(s: HandbookSignal) {
  if (s.kind === 'semaphore')
    return frontLayers([
      semaphoreStructure(s.arms ?? 1),
      semaphoreMovingParts(
        semaphoreArmAngles(s.arms ?? 1, s.aspect ?? 'halt', null),
      ),
    ]);
  if (s.kind === 'distant')
    return frontLayers(distantLayers(distantFold(!!s.clear, null)));
  const variant = s.variant ?? 'mast';
  return [
    ...frontLayers([groundSignalAssembly(variant).parts]),
    ...groundSignalFace(variant, s.clear ? Math.PI / 4 : 0, 0, false, true),
  ];
}
function frontLayers(layers: Part[][]) {
  return layers.flatMap((layer) => {
    const parts = placeAssembly({ id: 'handbook-front', parts: layer }, {});
    const faces = distantLayerOrdered(layer)
      ? parts.flatMap((p) =>
          p.shapes.flatMap((s) => frontFaces([{ ...p, shapes: [s] }])),
        )
      : frontFaces(parts);
    return faces.map((f) => ({
      points: f.points.flatMap((p) => [p.x, -p.z]),
      color: litColor(f.color, paintedLight(f)),
      alpha: f.alpha,
    }));
  });
}
export function frontFaces(parts: ReturnType<typeof placeAssembly>) {
  return assemblyFaces(parts)
    .filter((f) => Math.abs(f.normal.y) > 1e-8)
    .sort((a, b) => {
      const depth = (f: typeof a) =>
        f.points.reduce((sum, p) => sum + p.y, 0) / f.points.length;
      return depth(a) - depth(b);
    });
}
