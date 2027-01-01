import { g81Finish, type G81Region } from './g81-livery';
import { type GoodsVariant } from '../shared/g9-geometry';
import { mergeG81SideFaces } from './g81-animation-faces';
import type { G81Variant } from './g81-model';
import { gpuActive } from './gpu/gpu-routing';
import { poseAssembly } from './gpu/gpu-pose';
import { G81_REST } from './g81-motion';
import { ModelLayer } from './model-layer';
import type { Container } from './scene';
import type { MaterialPalette } from './coal-materials';
import type { PlacedPart } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import type { Face } from './modular/mesh';
import { paintAssemblyFaces } from './modular/drawing';
import { orderCoachFaces } from './compartment-coach-paint';
import { g10SideFaces } from './g10-side-view';
import { isG81MovingPart, placedG81MovingParts } from './g81-moving-parts';
import type { G81Motion } from './g81-motion';
import { t3WheelPlanes } from './t3-wheel-planes';

type Drawing = {
  gpu: boolean;
  angle: number;
  side: boolean;
  variant: G81Variant;
  short: GoodsVariant;
  region?: G81Region;
  materials: MaterialPalette;
  fixed: Face[];
  planes: Face[];
  rest: Container;
  moving: ModelLayer;
  last: string;
  settled: boolean;
};
const drawings = new WeakMap<Container, Drawing>();
export function attachG81Animation(
  object: Container,
  rest: Container,
  parts: PlacedPart[],
  materials: MaterialPalette,
  view: Pick<Drawing, 'angle' | 'side' | 'variant' | 'short' | 'region'>,
) {
  const { side } = view;
  const moving = new ModelLayer(),
    gpu = gpuActive() && !side,
    fixed = gpu ? [] : assemblyFaces(parts.filter((p) => !isG81MovingPart(p)));
  object.addChild(moving);
  moving.visible = false;
  drawings.set(object, {
    gpu,
    ...view,
    materials: { ...materials, locomotivePaint: materials.iron },
    fixed: side ? g10SideFaces(fixed) : fixed,
    planes: gpu || side ? [] : drivePlanes(parts),
    rest,
    moving,
    last: '0:0:0',
    settled: false,
  });
  const d = drawings.get(object)!;
  if (d.gpu) paintGpuPose(d, G81_REST);
}
export function updateG81Animation(
  object: Container,
  motion: G81Motion,
  settled = false,
) {
  const d = drawings.get(object);
  if (!d) return;
  if (!d.gpu) setSettled(d, settled);
  const m = quantized(motion),
    key = [m.rotation, m.sand, m.water].join(':');
  if (key === d.last) return;
  d.last = key;
  if (d.gpu) return paintGpuPose(d, m);
  const rest = Object.values(m).every((v) => v === 0);
  d.rest.visible = rest;
  d.moving.visible = !rest;
  if (rest) return;
  paintPose(d, m);
}
function paintPose(d: Drawing, m: G81Motion) {
  const faces = assemblyFaces(movingParts(d, m));
  const ordered = d.side
    ? mergeG81SideFaces(d.fixed, g10SideFaces(faces))
    : orderCoachFaces([...d.fixed, ...faces], d.planes);
  if (d.settled) d.moving.cacheAsTexture(false);
  d.moving.clear();
  paintAssemblyFaces(d.moving, ordered, d.materials);
  if (d.settled) d.moving.cacheAsTexture({ resolution: 64, antialias: true });
}
function quantized(m: G81Motion): G81Motion {
  return {
    rotation: (Math.round((m.rotation * 180) / Math.PI) * Math.PI) / 180,
    sand: Math.round(m.sand * 60) / 60,
    water: Math.round((m.water ?? 0) * 60) / 60,
  };
}

function setSettled(d: Drawing, settled: boolean) {
  if (d.settled === settled) return;
  d.settled = settled;
  d.moving.cacheAsTexture(
    settled ? { resolution: 64, antialias: true } : false,
  );
}

function paintGpuPose(d: Drawing, motion: G81Motion) {
  d.moving.visible = true;
  const parts = movingParts(d, motion);
  if (!poseAssembly(d.moving, parts, d.materials))
    paintAssemblyFaces(d.moving, assemblyFaces(parts), d.materials);
}

const drivePlanes = (parts: PlacedPart[]) => [
  ...assemblyFaces(parts.filter((p) => p.id.endsWith('roof'))),
  ...t3WheelPlanes(parts),
];

function movingParts(d: Drawing, m: G81Motion) {
  const parts = placedG81MovingParts(d.angle, m, d.variant, d.short);
  return g81Finish(parts, d.region ?? 'preussen');
}
