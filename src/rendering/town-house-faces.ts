import { assemblyFaces } from './modular/mesh';
import type { PlacedPart } from './modular/assembly';
const wallPart = (id: string) =>
  /^town:(front|back|east|west|corner:\d+|bay:face:\d+|tower:wall:\d+|attic:[^:]+:front)$/.test(
    id,
  );
export function townHouseFaces(parts: PlacedPart[]) {
  return parts.flatMap((part) => {
    const faces = assemblyFaces([part]);
    if (!wallPart(part.id)) return faces;
    return faces.filter((face) => {
      const localY =
        -face.normal.x * Math.sin(part.angle) +
        face.normal.y * Math.cos(part.angle);
      return (
        localY > -0.99 &&
        !(face.normal.z < -0.99 && face.points.every((p) => p.z <= 0.001))
      );
    });
  });
}
