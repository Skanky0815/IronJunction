import { facesCamera } from './gpu/gpu-routing';
import { switchLanternParts } from './switch-lantern-model';
import type { LanternSide } from './switch-lantern-symbols';
import { frontFaces } from './handbook-signal-model';
import { litColor } from './modular/mesh';
import { paintedLight } from './modular/painted-finish';

export function switchLanternFront(
  side: LanternSide,
  branch: boolean,
  rear = false,
  hand: false | LanternSide = false,
) {
  const parts = switchLanternParts(
    side,
    branch ? (side * Math.PI) / 2 : 0,
    rear ? Math.PI : 0,
    hand,
  );
  const body = parts.filter((p) => !p.id.startsWith('lantern-face'));
  const faces = parts.filter(
    (p) => p.id.startsWith('lantern-face') && facesCamera(p.angle),
  );
  return [
    ...frontFaces(body),
    ...faces.flatMap((p) =>
      p.shapes.flatMap((s) => frontFaces([{ ...p, shapes: [s] }])),
    ),
  ].map((f) => ({
    points: f.points.flatMap((p) => [p.x, -p.z]),
    color: litColor(f.color, paintedLight(f)),
  }));
}
