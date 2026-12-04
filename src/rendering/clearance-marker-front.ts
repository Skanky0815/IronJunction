import { clearanceMarkerParts } from './clearance-marker-model';
import { frontFaces } from './handbook-signal-model';
import { litColor } from './modular/mesh';
import { paintedLight } from './modular/painted-finish';

export function clearanceMarkerFront() {
  return frontFaces(clearanceMarkerParts()).map((face) => ({
    points: face.points.flatMap((p) => [p.x, -p.z]),
    color: litColor(face.color, paintedLight(face)),
  }));
}
