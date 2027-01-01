import type { P8Region } from '../shared/p8-geometry';
import { p8Finish } from './p8-livery';
import { mergeG81SideFaces } from './g81-animation-faces';
import type { P8Variant } from './p8-model';
import { gpuActive } from './gpu/gpu-routing';
import { poseAssembly } from './gpu/gpu-pose';
import { P8_REST } from './p8-motion';
import { ModelLayer } from './model-layer';
import type { Container } from './scene';
import type { MaterialPalette } from './coal-materials';
import type { PlacedPart } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import type { Face } from './modular/mesh';
import { paintAssemblyFaces } from './modular/drawing';
import { orderCoachFaces } from './compartment-coach-paint';
import { g10SideFaces } from './g10-side-view';
import { isP8MovingPart, placedP8MovingParts } from './p8-moving-parts';
import type { P8Motion } from './p8-motion';
import { t3WheelPlanes } from './t3-wheel-planes';

type Drawing = {
  region: P8Region;
  gpu: boolean;
  angle: number;
  side: boolean;
  variant: P8Variant;
  materials: MaterialPalette;
  fixed: Face[];
  planes: Face[];
  rest: Container;
  moving: ModelLayer;
  last: string;
};
const drawings = new WeakMap<Container, Drawing>();
export function attachP8Animation(
  object: Container,
  rest: Container,
  parts: PlacedPart[],
  materials: MaterialPalette,
  view: Pick<Drawing, 'angle' | 'side' | 'variant' | 'region'>,
) {
  const { side } = view;
  const moving = new ModelLayer(),
    gpu = gpuActive() && !side,
    fixed = gpu ? [] : assemblyFaces(parts.filter((p) => !isP8MovingPart(p)));
  object.addChild(moving);
  moving.visible = false;
  drawings.set(object, {
    ...view,
    gpu,
    materials: { ...materials, locomotivePaint: materials.iron },
    fixed: side ? g10SideFaces(fixed) : fixed,
    planes: gpu || side ? [] : drivePlanes(parts),
    rest,
    moving,
    last: '0:0:0:0:0:0',
  });
  const d = drawings.get(object)!;
  if (d.gpu) paintGpuPose(d, P8_REST);
}
export function updateP8Animation(object: Container, motion: P8Motion) {
  const d = drawings.get(object);
  if (!d) return;
  const m = quantized(motion),
    key = JSON.stringify(m);
  if (key === d.last) return;
  d.last = key;
  if (d.gpu) return paintGpuPose(d, m);
  const rest = Object.values(m).every((v) => !v);
  d.rest.visible = rest;
  d.moving.visible = !rest;
  if (rest) return;
  paintPose(d, m);
}
function movingPose(d: Drawing, m: P8Motion) {
  return p8Finish(placedP8MovingParts(d.angle, m, d.variant), d.region);
}
function paintPose(d: Drawing, m: P8Motion) {
  const faces = assemblyFaces(movingPose(d, m));
  const ordered = d.side
    ? mergeG81SideFaces(d.fixed, g10SideFaces(faces))
    : orderCoachFaces([...d.fixed, ...faces], d.planes);
  d.moving.clear();
  paintAssemblyFaces(d.moving, ordered, d.materials);
}
function quantized(m: P8Motion): P8Motion {
  return {
    ...m,
    rotation: (Math.round((m.rotation * 180) / Math.PI) * Math.PI) / 180,
    sand: Math.round(m.sand * 60) / 60,
    water: Math.round(m.water * 60) / 60,
    leadingYaw: m.leadingYaw,
    tenderRearYaw: m.tenderRearYaw,
    tenderFrontYaw: m.tenderFrontYaw,
  };
}

function paintGpuPose(d: Drawing, motion: P8Motion) {
  d.moving.visible = true;
  const parts = movingPose(d, motion);
  if (!poseAssembly(d.moving, parts, d.materials))
    paintAssemblyFaces(d.moving, assemblyFaces(parts), d.materials);
}

const drivePlanes = (parts: PlacedPart[]) => [
  ...assemblyFaces(parts.filter((p) => p.id.endsWith('roof'))),
  ...t3WheelPlanes(parts),
];
