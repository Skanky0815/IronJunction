import { point, type Part, type Vec3 } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import { ommkPart } from './ommk-spec';
export function ommkHinge(
  id: string,
  shapes: Part['shapes'],
  hinge: Vec3,
  angle: number,
) {
  const part = { id, origin: point(), position: point(), angle: 0, shapes };
  const local = (p: Vec3) => point(p.x - hinge.x, p.y - hinge.y, p.z - hinge.z);
  return {
    ...ommkPart(
      id,
      assemblyFaces([part]).map((f) => ({
        kind: 'surface',
        points: f.points.map(local),
        color: f.color,
        material: f.material,
      })),
      hinge,
    ),
    yaw: angle,
    anchors: { hinge: point() },
  };
}

export function ommkDropHinge(
  id: string,
  shapes: Part['shapes'],
  hinge: Vec3,
  angle: number,
) {
  const part = { id, origin: point(), position: point(), angle: 0, shapes };
  const rotate = (p: Vec3) => {
    const y = p.y - hinge.y,
      z = p.z - hinge.z;
    return point(
      p.x - hinge.x,
      y * Math.cos(angle) - z * Math.sin(angle),
      y * Math.sin(angle) + z * Math.cos(angle),
    );
  };
  return {
    ...ommkPart(
      id,
      assemblyFaces([part]).map((f) => ({
        kind: 'surface',
        points: f.points.map(rotate),
        color: f.color,
        material: f.material,
      })),
      hinge,
    ),
    anchors: { hinge: point() },
  };
}
