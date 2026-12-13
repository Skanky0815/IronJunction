import { Container } from './scene';
import { ModelLayer } from './model-layer';
import { gpuActive, gpuScope } from './gpu/gpu-routing';
import { paintCoachLayer, coachLayer } from './compartment-coach-paint';
import { point, transform } from './modular/assembly';
import { placedOmmkParts } from './ommk-model';
import { ommkDoors } from './ommk-doors';
import { ommkSpec, type OmmkVariant } from './ommk-spec';
import { ommkWheels } from './ommk-wheels';
import type { MaterialPalette } from './coal-materials';
export type OmmkMotion = { door: number; lower: number; wheelAngle: number };
const motions = new WeakMap<Container, (motion: OmmkMotion) => void>();
export const ommkMovingPart = (id: string) =>
  /:(door|upper-hatch|lower-hatch|hatch-lintel|wheel-spokes):/.test(id);
export function addOmmkMotion(
  object: Container,
  v: OmmkVariant,
  palette: MaterialPalette,
  angle: number,
  side: boolean,
  fill = 1,
) {
  const wheels = ommkWheels(v, angle, side),
    doors = new ModelLayer();
  object.addChild(
    wheels.root,
    staticLayer(v, palette, angle, side, fill),
    doors,
  );
  motions.set(
    object,
    motionUpdater(
      v,
      palette,
      angle,
      side,
      wheels.update,
      doors,
      gpuActive() && !side,
    ),
  );
  updateOmmkMotion(object, restingMotion(v));
}
function doorParts(
  v: OmmkVariant,
  angle: number,
  upper: number,
  lower: number,
) {
  const center = ommkSpec(v).center;
  return ommkDoors(v, upper, lower).map((p) => ({
    ...p,
    position: transform(
      point(p.origin.x - center, p.origin.y, p.origin.z),
      point(),
      angle,
    ),
    angle: angle + (p.yaw ?? 0),
  }));
}
export function updateOmmkMotion(object: Container, motion: OmmkMotion) {
  motions.get(object)?.(motion);
}

function motionUpdater(
  v: OmmkVariant,
  palette: MaterialPalette,
  angle: number,
  side: boolean,
  updateWheels: (phase: number) => void,
  doors: ModelLayer,
  gpu: boolean,
) {
  let phase = NaN,
    upper = NaN,
    lower = NaN;
  return (motion: OmmkMotion) => {
    if (phase !== motion.wheelAngle) updateWheels((phase = motion.wheelAngle));
    if (upper === motion.door && lower === motion.lower) return;
    upper = motion.door;
    lower = motion.lower;
    const draw = () => {
      doors.clear();
      paintCoachLayer(doors, doorParts(v, angle, upper, lower), palette, side);
    };
    if (gpu) gpuScope(draw);
    else draw();
  };
}

function staticLayer(
  v: OmmkVariant,
  palette: MaterialPalette,
  angle: number,
  side: boolean,
  fill: number,
) {
  return coachLayer(
    placedOmmkParts(v, angle, fill).filter((p) => !ommkMovingPart(p.id)),
    palette,
    side,
  );
}

function restingMotion(v: OmmkVariant): OmmkMotion {
  return {
    door: Number(v.endsWith('Open')),
    lower: Number(v.endsWith('Open')),
    wheelAngle: 0,
  };
}
