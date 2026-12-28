import { ccDoorAnimation } from './cc-door-animation';
import {
  ccDoorPart,
  ccSpokePart,
  ccWheelParts,
  closedCcMotion,
} from './cc-motion';
import type { CoachMotion } from './compartment-coach-motion';
import type { PlacedPart } from './modular/assembly';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import { paintCoachLayer } from './compartment-coach-paint';
import { coachPalette } from './compartment-coach-drawing';
import { placedCcParts } from './cc-model';
import { addCcLettering } from './cc-lettering';
import { ccDimensions } from './cc-spec';
import { gpuActive, gpuModelOf } from './gpu/gpu-routing';
import type { ccTrackPose } from './cc-track-pose';
import type { CcVariant } from './cc-spec';

export type CcBogieMotion = { front: number; rear: number };
type Drawing = {
  variant: CcVariant;
  angle: number;
  side: boolean;
  palette: MaterialPalette;
  front: ModelLayer;
  rear: ModelLayer;
  last: string;
  parts: PlacedPart[];
  phase: number;
  frontSpokes: ModelLayer;
  rearSpokes: ModelLayer;
  doors: ReturnType<typeof ccDoorAnimation>;
};
const drawings = new WeakMap<Container, Drawing>();
export function createCc(
  variant: CcVariant,
  materials: MaterialPalette,
  angle = 0,
  side = false,
  bogieOnly = false,
  number?: string,
) {
  const car = new Container({ label: 'vehicle:cc:' + variant }),
    palette = coachPalette(materials);
  const d = makeDrawing(variant, angle, side, palette);
  car.addChild(d.front, d.rear);
  if (!bogieOnly)
    addBody(car, d.parts, palette, side, variant, angle, d.doors, number);
  drawings.set(car, d);
  updateCcBogies(car, { front: 0, rear: 0 }, bogieOnly);
  if (!bogieOnly) updateCcMotion(car, closedCcMotion());
  return car;
}
export function updateCcBogies(
  car: Container,
  motion: CcBogieMotion,
  bogieOnly = false,
) {
  const d = drawings.get(car);
  if (!d) return;
  const key = motion.front + ':' + motion.rear;
  if (d.last === key) return;
  d.last = key;
  const parts = placedCcParts(d.variant, d.angle, {
    'ccBogie:front': motion.front,
    'ccBogie:rear': motion.rear,
  });
  d.parts = parts;
  for (const name of ['front', 'rear'] as const) paintBogie(d, name, bogieOnly);
  paintWheels(d, bogieOnly);
}

export function placeCcTrackBogies(
  car: Container,
  pose: ReturnType<typeof ccTrackPose>,
) {
  const d = drawings.get(car);
  if (!d) return;
  const gpu = gpuActive();
  if (!gpu)
    updateCcBogies(car, {
      front: pose.front.angle - d.angle,
      rear: pose.rear.angle - d.angle,
    });
  for (const name of ['front', 'rear'] as const) {
    const p = pose[name],
      pivot =
        name === 'front'
          ? ccDimensions(d.variant).pivot
          : -ccDimensions(d.variant).pivot;
    const angle = gpu ? p.angle : d.angle;
    if (gpu) turnBogie(d, name, p.angle);
    d[name].position.set(
      p.x - pose.x - Math.cos(angle) * pivot,
      p.y - pose.y - Math.sin(angle) * pivot,
    );
  }
}

function addBody(
  car: Container,
  parts: PlacedPart[],
  palette: MaterialPalette,
  side: boolean,
  variant: CcVariant,
  angle: number,
  doors: ReturnType<typeof ccDoorAnimation>,
  number?: string,
) {
  const body = new ModelLayer();
  paintCoachLayer(
    body,
    parts.filter((p) => !p.id.startsWith('cc:bogie:') && !ccDoorPart(p)),
    palette,
    side,
  );
  car.addChild(doors.far, body, doors.near, doors.labels);
  addCcLettering(car, variant, angle, side, number);
}
export function updateCcMotion(car: Container, motion: CoachMotion) {
  const d = drawings.get(car);
  if (!d) return false;
  const changed = d.doors.update(motion);
  const phase =
    (Math.round((motion.wheelAngle * 180) / Math.PI) * Math.PI) / 180;
  if (d.phase === phase) return changed;
  d.phase = phase;
  paintWheels(d, false);
  return true;
}
function paintWheels(d: Drawing, bogieOnly: boolean) {
  for (const name of ['front', 'rear'] as const) {
    const layer = d[name === 'front' ? 'frontSpokes' : 'rearSpokes'];
    layer.clear();
    if (bogieOnly && name === 'rear') continue;
    const parts = ccWheelParts(
      d.parts,
      d.phase,
      ccDimensions(d.variant).axleBase,
    ).filter((p) => p.id.startsWith('cc:bogie:' + name));
    if (bogieOnly)
      for (const p of parts)
        p.position = {
          ...p.position,
          x: p.position.x - Math.cos(d.angle) * ccDimensions(d.variant).pivot,
          y: p.position.y - Math.sin(d.angle) * ccDimensions(d.variant).pivot,
        };
    paintCoachLayer(layer, parts, d.palette, d.side);
  }
}

function makeDrawing(
  variant: CcVariant,
  angle: number,
  side: boolean,
  palette: MaterialPalette,
): Drawing {
  const front = new ModelLayer(),
    rear = new ModelLayer();
  const frontSpokes = new ModelLayer(),
    rearSpokes = new ModelLayer();
  front.addChild(frontSpokes);
  rear.addChild(rearSpokes);
  return {
    variant,
    angle,
    side,
    palette,
    front,
    rear,
    frontSpokes,
    rearSpokes,
    last: '',
    phase: 0,
    parts: placedCcParts(variant, angle),
    doors: ccDoorAnimation(variant, palette, angle, side),
  };
}

function paintBogie(d: Drawing, name: 'front' | 'rear', bogieOnly: boolean) {
  const layer = d[name];
  layer.clear();
  if (bogieOnly && name === 'rear') return;
  const group = d.parts.filter(
    (p) => p.id.startsWith('cc:bogie:' + name) && !ccSpokePart(p),
  );
  if (bogieOnly)
    for (const p of group)
      p.position = {
        ...p.position,
        x: p.position.x - Math.cos(d.angle) * ccDimensions(d.variant).pivot,
        y: p.position.y - Math.sin(d.angle) * ccDimensions(d.variant).pivot,
      };
  paintCoachLayer(layer, group, d.palette, d.side);
}

function turnBogie(d: Drawing, name: 'front' | 'rear', angle: number) {
  gpuModelOf(d[name])?.place(0, 0, angle);
  gpuModelOf(d[name === 'front' ? 'frontSpokes' : 'rearSpokes'])?.place(
    0,
    0,
    angle,
  );
}
