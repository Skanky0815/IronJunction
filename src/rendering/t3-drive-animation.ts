import type { T3Region } from '../shared/t3-regional';
import { gpuActive } from './gpu/gpu-routing';
import { poseAssembly } from './gpu/gpu-pose';
import { ModelLayer } from './model-layer';
import type { Container } from './scene';
import type { MaterialPalette } from './coal-materials';
import type { PlacedPart } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import type { Face } from './modular/mesh';
import { paintAssemblyFaces } from './modular/drawing';
import { orderCoachFaces } from './compartment-coach-paint';
import { g10SideFaces } from './g10-side-view';
import { isT3MovingPart, placedT3MovingParts } from './t3-moving-parts';
import { t3WheelPlanes } from './t3-wheel-planes';

type DriveDrawing = {
  gpu: boolean;
  angle: number;
  side: boolean;
  materials: MaterialPalette;
  fixed: Face[];
  planes: Face[];
  rest: Container;
  moving: ModelLayer;
  last: number;
  wheel?: boolean;
  region?: T3Region;
};
const drawings = new WeakMap<Container, DriveDrawing>();
const drivePlanes = (parts: PlacedPart[]) => [
  ...assemblyFaces(parts.filter((p) => p.id.endsWith('roof'))),
  ...t3WheelPlanes(parts),
];
export function attachT3Drive(
  object: Container,
  rest: Container,
  parts: PlacedPart[],
  materials: MaterialPalette,
  angle: number,
  side: boolean,
  wheel?: boolean,
  region?: T3Region,
) {
  const moving = new ModelLayer(),
    fixed = assemblyFaces(parts.filter((p) => !isT3MovingPart(p))),
    planes = drivePlanes(parts);
  object.addChild(moving).visible = false;
  const gpu = gpuActive() && !side;
  drawings.set(object, {
    gpu,
    angle,
    side,
    materials: { ...materials, locomotivePaint: materials.iron },
    fixed: side ? g10SideFaces(fixed) : fixed,
    planes,
    rest,
    moving,
    last: 0,
    wheel,
    region,
  });
  if (gpu) paintGpuDrive(drawings.get(object)!, 0);
}
function paintGpuDrive(d: DriveDrawing, phase: number) {
  d.moving.visible = true;
  const parts = movingParts(d, (phase * Math.PI) / 180);
  if (!poseAssembly(d.moving, parts, d.materials))
    paintAssemblyFaces(d.moving, assemblyFaces(parts), d.materials);
}
export function updateT3Drive(object: Container, rotation: number) {
  const d = drawings.get(object),
    phase = Math.round((rotation * 180) / Math.PI) % 360;
  if (!d || d.last === phase) return;
  d.last = phase;
  if (d.gpu) return paintGpuDrive(d, phase);
  d.rest.visible = phase === 0;
  d.moving.visible = phase !== 0;
  if (phase === 0) return;
  const moving = movingParts(d, (phase * Math.PI) / 180),
    faces = assemblyFaces(moving),
    combined = [...d.fixed, ...(d.side ? g10SideFaces(faces) : faces)];
  const ordered = d.side
    ? combined.sort((a, b) => a.depth - b.depth)
    : orderCoachFaces(combined, d.planes);
  paintAssemblyFaces(d.moving, ordered, d.materials);
}
function movingParts(d: DriveDrawing, rotation: number) {
  const parts = placedT3MovingParts(d.angle, rotation, d.region);
  if (d.wheel === undefined) return parts;
  const side = Math.cos(d.angle) >= 0 ? 1 : -1;
  return parts
    .filter(
      (p) =>
        p.id.startsWith(`t3:wheel:1:${side}:`) &&
        (d.wheel || !p.id.endsWith(':counterweight')),
    )
    .map((p) => ({ ...p, position: { ...p.position, x: 0, y: 0 } }));
}
