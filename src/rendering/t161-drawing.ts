import { workshopMaterials } from './workshop-materials';
import { swivelDoor, workshopMotion, workshopParts } from './workshop-model';
import { closedHatches, type HatchMotion } from './t161-hatches';
import type { PlacedPart } from './modular/assembly';
import { T161 } from '../shared/t161-geometry';
import { Container } from './scene';
import type { MaterialPalette } from './coal-materials';
import { gpuActive } from './gpu/gpu-routing';
import { ModelLayer } from './model-layer';
import { poseAssembly } from './gpu/gpu-pose';
import { paintCoachLayer, coachLayer } from './compartment-coach-paint';
import { addLocoPlates, type Plaque } from './loco-plate-lettering';
import { placedT161Parts, movingT161Parts } from './t161-model';
import { t3WheelPlanes } from './t3-wheel-planes';

export const T161_NUMBER = 'T 16.1 · 8158';
export const T161_PLAQUES: Plaque[] = [
  ['front', 4.53, 0.885, T161.boilerZ],
  ['emblem', -2.88, 1.47, 2.29],
  ['cab', -2.88, 1.47, 1.9],
];
export const EL_PLAQUES: Plaque[] = [
  T161_PLAQUES[0],
  ['imperial', -2.88, 1.47, 2.29],
  T161_PLAQUES[2],
];
export function createT161(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  chassis = false,
  number = T161_NUMBER,
  el = false,
) {
  const object = new Container({ label: 'vehicle:t161:modular-draft' });
  const parts = placedT161Parts(angle, chassis, 0, closedHatches, el);
  const palette = workshopMaterials(materials);
  const gpu = gpuActive() && !side;
  const fixed = gpu ? parts.filter((a) => !moving(a)) : parts;
  const wheels = gpu || side ? [] : t3WheelPlanes(parts);
  const body = coachLayer(fixed, palette, side, wheels);
  const layer = new ModelLayer();
  object.addChild(body, layer);
  const view = { gpu, angle, side, chassis, el };
  const draw = motionPainter(body, layer, palette, view);
  if (gpu) draw(rest);
  animations.set(object, { draw, last: rest });
  if (!chassis)
    addLocoPlates(object, el ? EL_PLAQUES : T161_PLAQUES, number, {
      angle,
      side,
    });
  return object;
}
const moving = ({ id }: { id: string }) =>
  id === 't161:smokebox-door' ||
  id.startsWith('t161:sand-lid:') ||
  id.startsWith('t161:hatch:') ||
  /:(spokes|counterweight)$|^t161:(valve|cranks|coupling-rods|connecting-rod):/.test(
    id,
  );
type Timing = { elapsed: number; remaining: number } | null;
type Motion = HatchMotion & { phase: number; door: number; timing: Timing };
const rest: Motion = { phase: 0, door: 0, timing: null, ...closedHatches };
const animations = new WeakMap<
  Container,
  { draw: (m: Motion) => void; last: Motion }
>();
export function updateT161(
  object: Container,
  rotation: number,
  hatches: HatchMotion = closedHatches,
  door = 0,
  timing: Timing = null,
) {
  const entry = animations.get(object);
  if (!entry) return false;
  const phase = (Math.round((rotation * 180) / Math.PI) * Math.PI) / 180;
  const { water, coal, sand = 0 } = hatches;
  const last = entry.last;
  if (
    last.phase === phase &&
    last.water === water &&
    last.coal === coal &&
    (last.sand ?? 0) === sand &&
    last.door === door &&
    last.timing?.remaining === timing?.remaining
  )
    return false;
  entry.last = { phase, water, coal, sand, door, timing };
  entry.draw(entry.last);
  return true;
}
function doorPose(parts: PlacedPart[], m: Motion) {
  if (!m.door && !m.timing) return parts;
  return parts.flatMap((part) => {
    if (part.id !== 't161:smokebox-door') return [part];
    if (m.timing)
      return workshopParts(
        part,
        workshopMotion(m.timing.elapsed, m.timing.remaining),
      );
    return [swivelDoor(part, m.door)];
  });
}
function motionPainter(
  body: ModelLayer,
  layer: ModelLayer,
  palette: MaterialPalette,
  view: {
    gpu: boolean;
    angle: number;
    side: boolean;
    chassis: boolean;
    el: boolean;
  },
) {
  const { gpu, angle, side, chassis } = view;
  return (m: Motion) => {
    const build = gpu ? movingT161Parts : placedT161Parts;
    const all = build(angle, chassis, m.phase, m, view.el);
    const frame = doorPose(gpu ? all.filter(moving) : all, m);
    if (gpu && poseAssembly(layer, frame, palette)) return;
    paintCoachLayer(
      layer,
      frame,
      palette,
      side,
      gpu || side ? [] : t3WheelPlanes(all),
    );
    body.visible = gpu;
  };
}
