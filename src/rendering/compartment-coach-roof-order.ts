import { viewDepth } from './modular/assembly';
import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import type { Face } from './modular/mesh';

type SortFaces = (faces: Face[]) => Face[];
const distance = (p: Vec3, plane: Face) => {
  const a = plane.points[0],
    n = plane.normal;
  return (p.x - a.x) * n.x + (p.y - a.y) * n.y + (p.z - a.z) * n.z;
};
export function roofOrder(
  faces: Face[],
  planes: Face[],
  sort: SortFaces,
  index = 0,
): Face[] {
  if (!faces.length) return [];
  if (index >= planes.length) return sort(faces);
  const behind: Face[] = [],
    front: Face[] = [],
    coplanar: Face[] = [];
  const plane = planes[index];
  for (const face of faces) {
    const values = face.points.map((p) => distance(p, plane));
    const lo = Math.min(...values),
      hi = Math.max(...values);
    if (lo >= -1e-7 && hi <= 1e-7) coplanar.push(face);
    else if (lo >= -1e-7) front.push(face);
    else if (hi <= 1e-7) behind.push(face);
    else {
      behind.push(clippedFace(face, plane, -1));
      front.push(clippedFace(face, plane, 1));
    }
  }
  return [
    ...roofOrder(behind, planes, sort, index + 1),
    ...sort(coplanar),
    ...roofOrder(front, planes, sort, index + 1),
  ];
}
function clippedFace(face: Face, plane: Face, side: number): Face {
  const points: Vec3[] = [];
  for (let i = 0; i < face.points.length; i++) {
    const a = face.points[i],
      b = face.points[(i + 1) % face.points.length];
    const da = distance(a, plane),
      db = distance(b, plane);
    if (da * side >= 0) points.push(a);
    if ((da < 0 && db > 0) || (da > 0 && db < 0)) {
      const t = da / (da - db);
      points.push(
        point(
          a.x + t * (b.x - a.x),
          a.y + t * (b.y - a.y),
          a.z + t * (b.z - a.z),
        ),
      );
    }
  }
  return {
    ...face,
    points,
    depth: points.reduce((sum, p) => sum + viewDepth(p), 0) / points.length,
  };
}
