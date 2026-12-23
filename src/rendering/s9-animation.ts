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
import { s9Boiler } from './s9-boiler';
import { s9Hatches } from './s9-hatches';
import { s9Tender } from './s9-tender';
import { assemblyFaces } from './modular/mesh';
import type { Face } from './modular/mesh';
import { S9_REST, type S9Motion } from './s9-motion';
import { s9WheelSets } from './s9-frame';
import { s9RunningGear } from './s9-gear';
import { S9_ROOTS, placeS9, s9VariantFilter, type S9Variant } from './s9-model';
import { t3WheelPlanes } from './t3-wheel-planes';

export const isS9MovingPart = (p: { id: string }) =>
  /:(spokes|counterweight)$/.test(p.id) ||
  /^s9:(leading|tender-bogie:)/.test(p.id) ||
  /^s9:(coupling-rods:|connecting-rod:|heusinger:|reverser$|sand-lid$|water-lid$)/.test(
    p.id,
  );

export function placedS9MovingParts(
  angle: number,
  motion: S9Motion,
  variant: S9Variant,
) {
  const moving = [
    ...s9WheelSets(
      motion.rotation,
      variant === 'engine' || variant === 'tender' ? variant : undefined,
    ),
    ...(variant === 'tender'
      ? []
      : [-1, 1].flatMap((side) => s9RunningGear(side, motion.rotation))),
    ...(variant === 'chassis' ? [] : s9Hatches(lids(), motion)),
  ]
    .filter(isS9MovingPart)
    .filter((p) => variant !== 'chassis' || !p.id.startsWith('s9:reverser'));
  const parts = s9VariantFilter(
    optimizeG81Parts([...S9_ROOTS, ...moving], 's9:engine'),
    variant,
  );
  return placeS9(parts, angle, variant, motion).filter((p) => p.shapes.length);
}

let lidParts: Part[] | undefined;
const lids = () =>
  (lidParts ??= [...s9Boiler(), ...s9Tender()].filter((p) =>
    /:(sand-lid|water-lid)$/.test(p.id),
  ));

type Drawing = {
  gpu: boolean;
  angle: number;
  side: boolean;
  variant: S9Variant;
  materials: MaterialPalette;
  fixed: Face[];
  planes: Face[];
  rest: Container;
  moving: ModelLayer;
  last: string;
};
const drawings = new WeakMap<Container, Drawing>();

export function attachS9Animation(
  object: Container,
  rest: Container,
  parts: PlacedPart[],
  materials: MaterialPalette,
  view: { angle: number; side: boolean; variant: S9Variant },
) {
  const moving = new ModelLayer(),
    gpu = gpuActive() && !view.side,
    fixed = gpu ? [] : assemblyFaces(parts.filter((p) => !isS9MovingPart(p)));
  object.addChild(moving);
  moving.visible = false;
  const d: Drawing = {
    ...view,
    gpu,
    materials: { ...materials, locomotivePaint: materials.iron },
    fixed: view.side ? g10SideFaces(fixed) : fixed,
    planes: gpu || view.side ? [] : t3WheelPlanes(parts),
    rest,
    moving,
    last: '',
  };
  drawings.set(object, d);
  if (gpu) paintPose(d, S9_REST);
}

export function updateS9Animation(object: Container, motion: S9Motion) {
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

function paintPose(d: Drawing, m: S9Motion) {
  d.moving.visible = true;
  const parts = placedS9MovingParts(d.angle, m, d.variant);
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
