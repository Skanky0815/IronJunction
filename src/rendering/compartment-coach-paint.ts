import { poseRepeated } from './gpu/gpu-pose';
import { cacheFlat, gpuActive } from './gpu/gpu-routing';
import { facesViewer, viewDepth } from './modular/assembly';
import { roofOrder } from './compartment-coach-roof-order';
import { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import { point } from './modular/assembly';
import type { PlacedPart, Vec3 } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import type { Face } from './modular/mesh';
import { paintAssemblyFaces } from './modular/drawing';
import { paintG10Side } from './g10-side-view';

const BAND = 0.18;
const depth = viewDepth;
export function coachLayer(
  parts: PlacedPart[],
  materials: MaterialPalette,
  side: boolean,
  occlusion: Face[] = [],
) {
  const g = new ModelLayer();
  paintCoachLayer(g, parts, materials, side, occlusion);
  cacheFlat(g);
  return g;
}
export function paintCoachLayer(
  g: ModelLayer,
  parts: PlacedPart[],
  materials: MaterialPalette,
  side: boolean,
  occlusion: Face[] = [],
) {
  if (gpuActive() && !side) {
    if (!poseRepeated(g, parts, materials))
      paintAssemblyFaces(g, assemblyFaces(parts), materials);
    return;
  }
  if (side) paintG10Side(g, parts, materials);
  else {
    const faces = assemblyFaces(parts).filter(visible);
    const planes = assemblyFaces(
      parts.filter((p) => p.id.endsWith('roof')),
    ).filter(visible);
    const ordered = orderCoachFaces(faces, [...planes, ...occlusion]);
    paintAssemblyFaces(g, ordered, materials);
  }
}
function depthSlices(face: Face): Face[] {
  const values = face.points.map(depth),
    start = Math.floor(Math.min(...values) / BAND),
    end = Math.ceil(Math.max(...values) / BAND);
  if (end - start < 2) return [face];
  return Array.from({ length: end - start }, (_, i) => {
    const lo = (start + i) * BAND;
    const points = clip(clip(face.points, lo, true), lo + BAND, false);
    return {
      ...face,
      points,
      depth: points.reduce((sum, p) => sum + depth(p), 0) / points.length,
    };
  }).filter((f) => f.points.length >= 3);
}
function clip(points: Vec3[], plane: number, above: boolean): Vec3[] {
  const result: Vec3[] = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length],
      da = depth(a),
      db = depth(b),
      insideA = above ? da >= plane : da <= plane,
      insideB = above ? db >= plane : db <= plane;
    if (insideA) result.push(a);
    if (insideA !== insideB) {
      const t = (plane - da) / (db - da);
      result.push(
        point(
          a.x + t * (b.x - a.x),
          a.y + t * (b.y - a.y),
          a.z + t * (b.z - a.z),
        ),
      );
    }
  }
  return result;
}

const visible = (f: Face) => facesViewer(f.normal) > 1e-7;
function sortSlices(faces: Face[]) {
  return faces.flatMap(depthSlices).sort((a, b) => a.depth - b.depth);
}

export function orderCoachFaces(faces: Face[], planes: Face[]) {
  return roofOrder(faces.filter(visible), planes.filter(visible), sortSlices);
}
