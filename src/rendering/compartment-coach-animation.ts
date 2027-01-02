import { coachAxleBase } from './compartment-coach-length';
import { gpuActive } from './gpu/gpu-routing';
import { paintDetails } from './gpu/gpu-details';
import { spokePart } from './wheel-spokes';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import { coachLayer, paintCoachLayer } from './compartment-coach-paint';
import { placedCoachParts } from './compartment-coach-model';
import {
  coachDoorDrives,
  coachDoorPart,
  coachMovingPart,
  coachRotatedSpokes,
} from './compartment-coach-motion';
import type { CoachMotion } from './compartment-coach-motion';
import type { PlacedPart } from './modular/assembly';
import { COACH_LIVERIES } from './compartment-coach-spec';
import type { CoachLivery } from './compartment-coach-spec';
import { addCoachLettering } from './compartment-coach-lettering';
import {
  doorLabelLayer,
  updateDoorLabels,
} from './compartment-coach-door-labels';
import type { DoorLabel } from './compartment-coach-door-labels';
import { coachPalette } from './compartment-coach-drawing';

type Moving = {
  variant: CoachLivery;
  angle: number;
  length: number;
  side: boolean;
  palette: MaterialPalette;
  far: ModelLayer;
  near: ModelLayer;
  spokes: ModelLayer;
  labels: Container;
  parts: PlacedPart[];
  lastDoor: string;
  lastWheel: number;
};
const motions = new WeakMap<Container, Moving>();
export function createAnimatedCompartmentCoach(
  variant: CoachLivery,
  materials: MaterialPalette,
  angle: number,
  side: boolean,
  length: number,
  vehicleNumber?: string,
) {
  const object = new Container(),
    palette = coachPalette(materials);
  const parts = placedCoachParts(variant, angle, length);
  const moving = movingLayers(variant, angle, side, length, palette, parts);
  addLayers(object, moving);
  addCoachLettering(object, variant, angle, side, length, false, vehicleNumber);
  object.label = `vehicle:compartment-coach:${variant}${side ? ':side' : ''}`;
  motions.set(object, moving);
  updateCoachMotion(object, {
    door: 0,
    wheelAngle: 0,
    doorSide: Math.cos(angle) >= 0 ? 1 : -1,
  });
  return object;
}
function addLayers(object: Container, m: Moving) {
  const fixed = m.parts.filter((p) => !coachMovingPart(p));
  object.addChild(
    m.spokes,
    m.far,
    coachLayer(fixed, m.palette, m.side),
    m.near,
    m.labels,
  );
}
function movingLayers(
  variant: CoachLivery,
  angle: number,
  side: boolean,
  length: number,
  palette: MaterialPalette,
  parts: PlacedPart[],
): Moving {
  return {
    variant,
    angle,
    side,
    length,
    palette,
    parts,
    far: new ModelLayer(),
    near: new ModelLayer(),
    spokes: new ModelLayer(),
    labels: doorLabelLayer(doorLabels(variant)),
    lastDoor: '',
    lastWheel: NaN,
  };
}
export function updateCoachMotion(object: Container, motion: CoachMotion) {
  const m = motions.get(object);
  if (!m) return;
  const key = `${motion.door}:${motion.doorSide}`;
  if (m.lastDoor !== key) {
    m.lastDoor = key;
    paintDoors(m, motion);
  }
  if (m.lastWheel !== motion.wheelAngle) {
    m.lastWheel = motion.wheelAngle;
    paintSpokes(m, motion.wheelAngle);
  }
}
function paintDoors(m: Moving, motion: CoachMotion) {
  const parts = placedCoachParts(
    m.variant,
    m.angle,
    m.length,
    coachDoorDrives(motion, COACH_LIVERIES[m.variant].classes.length),
  );
  const doors = parts.filter(coachDoorPart),
    nearSide = Math.cos(m.angle) >= 0 ? 1 : -1;
  paintCoachLayer(
    m.far,
    doors.filter((p) => Number(p.id.split(':')[2]) !== nearSide),
    m.palette,
    m.side,
  );
  paintCoachLayer(
    m.near,
    doors.filter((p) => Number(p.id.split(':')[2]) === nearSide),
    m.palette,
    m.side,
  );
  updateDoorLabels(m.labels, parts, m.side, nearSide);
}

function paintSpokes(m: Moving, phase: number) {
  if (gpuActive() && !m.side) {
    const axle = coachAxleBase(m.variant, m.length) / 2;
    const part = spokePart([-axle, 0, axle], phase, 0);
    paintDetails(m.spokes, [part], m.angle, 0.006);
  } else
    paintCoachLayer(
      m.spokes,
      coachRotatedSpokes(m.parts, phase),
      m.palette,
      m.side,
    );
}

function doorLabels(variant: CoachLivery) {
  return [-1, 1].flatMap((side) =>
    COACH_LIVERIES[variant].classes.flatMap((value, i): DoorLabel[] => {
      const id = `coach:door:${side}:${i}`;
      if (variant !== 'mffec3') return [[id, value]];
      const fill = 0xfff9ed;
      return [
        [id, value, undefined, true, { height: 0.22, z: 1.85, fill }],
        [id, 'FEDCBA'[i], undefined, true, { height: 0.11, z: 1.62, fill }],
      ];
    }),
  );
}
