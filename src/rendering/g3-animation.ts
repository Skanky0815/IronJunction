import { type G3Region } from './g3-spec';
import { ModelLayer } from './model-layer';
import type { Container } from './scene';
import type { MaterialPalette } from './coal-materials';
import { orderCoachFaces } from './compartment-coach-paint';
import { mergeG81SideFaces } from './g81-animation-faces';
import { optimizeG81Parts } from './g81-render-detail';
import { g10SideFaces } from './g10-side-view';
import { gpuActive } from './gpu/gpu-routing';
import { poseAssembly } from './gpu/gpu-pose';
import { paintAssemblyFaces } from './modular/drawing';
import type { Part, PlacedPart } from './modular/assembly';
import { g3Boiler } from './g3-boiler';
import { g3Hatches } from './g3-hatches';
import { g3Tender } from './g3-tender';
import { assemblyFaces } from './modular/mesh';
import type { Face } from './modular/mesh';
import { G3_REST, type G3Motion } from './g3-motion';
import { g3Frame } from './g3-frame';
import { g3Gear } from './g3-gear';
import { G3_ROOTS, placeG3, g3VariantFilter, type G3Variant } from './g3-model';
import { t3WheelPlanes } from './t3-wheel-planes';

export const isG3MovingPart = (p: { id: string }) =>
  /:(spokes|counterweight)$/.test(p.id) ||
  /^g3:(allan:|coupling-rods:|connecting-rod:|sand-lid$|water-lid$)/.test(p.id);

export function placedG3MovingParts(
  angle: number,
  motion: G3Motion,
  variant: G3Variant,
  region: G3Region = 'preussen',
) {
  const moving = [
    ...g3Frame(motion.rotation, region),
    ...g3Gear(motion.rotation, region),
    ...(variant === 'chassis' ? [] : g3Hatches(lids(), motion)),
  ].filter(isG3MovingPart);
  const parts = g3VariantFilter(
    optimizeG81Parts([...G3_ROOTS, ...moving], 'g3:engine'),
    variant,
  );
  return placeG3(parts, angle, variant).filter((p) => p.shapes.length);
}

let lidParts: Part[] | undefined;
const lids = () =>
  (lidParts ??= [...g3Boiler(), ...g3Tender()].filter((p) =>
    /:(sand-lid|water-lid)$/.test(p.id),
  ));

type Drawing = {
  movingParts: typeof placedG3MovingParts;
  gpu: boolean;
  angle: number;
  side: boolean;
  variant: G3Variant;
  materials: MaterialPalette;
  fixed: Face[];
  planes: Face[];
  rest: Container;
  moving: ModelLayer;
  last: string;
};
const drawings = new WeakMap<Container, Drawing>();

export function attachG3Animation(
  object: Container,
  rest: Container,
  parts: PlacedPart[],
  materials: MaterialPalette,
  view: { angle: number; side: boolean; variant: G3Variant },
  movingParts = placedG3MovingParts,
  isMoving = isG3MovingPart,
) {
  const moving = new ModelLayer(),
    gpu = gpuActive() && !view.side,
    fixed = gpu ? [] : assemblyFaces(parts.filter((p) => !isMoving(p)));
  object.addChild(moving);
  moving.visible = false;
  const d: Drawing = {
    ...view,
    movingParts,
    gpu,
    materials: { ...materials, locomotivePaint: materials.iron },
    fixed: view.side ? g10SideFaces(fixed) : fixed,
    planes: gpu || view.side ? [] : t3WheelPlanes(parts),
    rest,
    moving,
    last: '',
  };
  drawings.set(object, d);
  if (gpu) paintPose(d, G3_REST);
}

export function updateG3Animation(object: Container, motion: G3Motion) {
  const d = drawings.get(object);
  if (!d) return;
  const m = {
    ...motion,
    rotation: (Math.round((motion.rotation * 180) / Math.PI) * Math.PI) / 180,
    sand: Math.round((motion.sand ?? 0) * 60) / 60,
    water: Math.round((motion.water ?? 0) * 60) / 60,
  };
  const key = JSON.stringify(m);
  if (key === d.last) return;
  d.last = key;
  if (d.gpu) return paintPose(d, m);
  const rest = Object.values(m).every((v) => !v);
  d.rest.visible = rest;
  d.moving.visible = !rest;
  if (!rest) paintPose(d, m);
}

function paintPose(d: Drawing, m: G3Motion) {
  d.moving.visible = true;
  const parts = d.movingParts(d.angle, m, d.variant);
  if (d.gpu) {
    if (!poseAssembly(d.moving, parts, d.materials))
      paintAssemblyFaces(d.moving, assemblyFaces(parts), d.materials);
    return;
  }
  const faces = assemblyFaces(parts);
  const ordered = d.side
    ? mergeG81SideFaces(d.fixed, g10SideFaces(faces))
    : orderCoachFaces([...d.fixed, ...faces], d.planes);
  d.moving.clear();
  paintAssemblyFaces(d.moving, ordered, d.materials);
}
