import type { CityVariant } from './t11-layout';
import { gpuActive } from './gpu/gpu-routing';
import { poseAssembly } from './gpu/gpu-pose';
import { T11_REST } from './t11-motion';
import { ModelLayer } from './model-layer';
import type { Container } from './scene';
import type { MaterialPalette } from './coal-materials';
import type { PlacedPart } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import type { Face } from './modular/mesh';
import { paintAssemblyFaces } from './modular/drawing';
import { orderCoachFaces } from './compartment-coach-paint';
import { g10SideFaces } from './g10-side-view';
import { isT11MovingPart, placedT11MovingParts } from './t11-moving-parts';
import type { T11Motion } from './t11-motion';
import { t3WheelPlanes } from './t3-wheel-planes';

type Drawing = {
  gpu: boolean;
  angle: number;
  side: boolean;
  chassis: boolean;
  key: CityVariant;
  materials: MaterialPalette;
  fixed: Face[];
  planes: Face[];
  rest: Container;
  moving: ModelLayer;
  last: string;
  settled: boolean;
};
const drawings = new WeakMap<Container, Drawing>();
export function attachT11Animation(
  object: Container,
  rest: Container,
  parts: PlacedPart[],
  materials: MaterialPalette,
  angle: number,
  side: boolean,
  chassis: boolean,
  key: CityVariant = 't11',
) {
  const moving = new ModelLayer(),
    fixed = assemblyFaces(parts.filter((p) => !isT11MovingPart(p)));
  object.addChild(moving);
  moving.visible = false;
  drawings.set(object, {
    gpu: gpuActive() && !side,
    angle,
    side,
    chassis,
    key,
    materials: { ...materials, locomotivePaint: materials.iron },
    fixed: side ? g10SideFaces(fixed) : fixed,
    planes: drivePlanes(parts),
    rest,
    moving,
    last: '0:0:0:0:0',
    settled: false,
  });
  if (gpuActive() && !side) paintGpuPose(drawings.get(object)!, T11_REST);
}
export function updateT11Animation(
  object: Container,
  motion: T11Motion,
  settled = false,
) {
  const d = drawings.get(object);
  if (!d) return;
  if (!d.gpu) setSettled(d, settled);
  const m = quantized(motion, d.key),
    key = [m.rotation, m.water, m.coal, m.sand, m.joint ?? 0].join(':');
  if (key === d.last) return;
  d.last = key;
  if (d.gpu) return paintGpuPose(d, m);
  const rest = Object.values(m).every((v) => v === 0);
  d.rest.visible = rest;
  d.moving.visible = !rest;
  if (rest) return;
  paintPose(d, m);
}
function paintPose(d: Drawing, m: T11Motion) {
  const faces = assemblyFaces(
    placedT11MovingParts(d.angle, m, d.chassis, d.key),
  );
  const all = [...d.fixed, ...(d.side ? g10SideFaces(faces) : faces)];
  const ordered = d.side
    ? all.sort((a, b) => a.depth - b.depth)
    : orderCoachFaces(all, d.planes);
  if (d.settled) d.moving.cacheAsTexture(false);
  d.moving.clear();
  paintAssemblyFaces(d.moving, ordered, d.materials);
  if (d.settled) d.moving.cacheAsTexture({ resolution: 64, antialias: true });
}
function quantized(m: T11Motion, key: CityVariant): T11Motion {
  const period = key === 't20' ? 360 * 17 : 720;
  return {
    rotation:
      ((Math.round((m.rotation * 180) / Math.PI) % period) * Math.PI) / 180,
    joint: m.joint ?? 0,
    water: Math.round(m.water * 60) / 60,
    coal: Math.round(m.coal * 60) / 60,
    sand: Math.round(m.sand * 60) / 60,
  };
}

function setSettled(d: Drawing, settled: boolean) {
  if (d.settled === settled) return;
  d.settled = settled;
  d.moving.cacheAsTexture(
    settled ? { resolution: 64, antialias: true } : false,
  );
}

function paintGpuPose(d: Drawing, motion: T11Motion) {
  d.moving.visible = true;
  const parts = placedT11MovingParts(d.angle, motion, d.chassis, d.key);
  if (!poseAssembly(d.moving, parts, d.materials))
    paintAssemblyFaces(d.moving, assemblyFaces(parts), d.materials);
}

const drivePlanes = (parts: PlacedPart[]) => [
  ...assemblyFaces(parts.filter((p) => p.id.endsWith('roof'))),
  ...t3WheelPlanes(parts),
];
