import { point, transform, type PlacedPart } from './modular/assembly';
import {
  coachRotatedSpokes,
  type CoachMotion,
} from './compartment-coach-motion';
import { ModelLayer } from './model-layer';
import { paintCoachLayer, coachLayer } from './compartment-coach-paint';
import type { MaterialPalette } from './coal-materials';
import type { Container } from './scene';
import { gpuActive, gpuScope } from './gpu/gpu-routing';

const spoke = (p: PlacedPart) => p.id.startsWith('local:wheel-spokes:');
type LocalMotion = CoachMotion & { serviceDoor?: number };
const entry = (p: PlacedPart) =>
  p.id === 'local:service' ||
  p.id.startsWith('local:door:') ||
  p.id.startsWith('local:gate:');
export function localDoors(parts: PlacedPart[], motion: LocalMotion) {
  const t = motion.doorSide ? Math.min(1, Math.max(0, motion.door)) : 0;
  return parts.filter(entry).map((p) => {
    const [, kind, end, side] = p.id.split(':');
    if (kind === 'service') {
      const slide = motion.serviceDoor ?? t;
      return slide
        ? {
            ...p,
            position: transform(point(-0.71 * slide, 0), p.position, p.angle),
          }
        : p;
    }
    if (kind === 'door')
      return {
        ...p,
        position: transform(point(0, -0.897 * t), p.position, p.angle),
      };
    if (Number(side) !== motion.doorSide) return p;
    return {
      ...p,
      angle: p.angle + (Number(end) * Number(side) * t * Math.PI) / 2,
    };
  });
}
type Moving = {
  parts: PlacedPart[];
  palette: MaterialPalette;
  flat: boolean;
  gpu: boolean;
  doors: ModelLayer;
  wheels: ModelLayer;
  last?: LocalMotion;
};
const moving = new WeakMap<Container, Moving>();
export function mountLocal(
  car: Container,
  parts: PlacedPart[],
  palette: MaterialPalette,
  flat: boolean,
) {
  const m = {
    parts,
    palette,
    flat,
    gpu: gpuActive() && !flat,
    doors: new ModelLayer(),
    wheels: new ModelLayer(),
  };
  moving.set(car, m);
  if (m.gpu)
    car.addChild(
      coachLayer(
        parts.filter((p) => !spoke(p) && !entry(p)),
        palette,
        false,
      ),
      m.wheels,
    );
  car.addChild(m.doors);
  updateLocal(car, { door: 0, doorSide: 0, wheelAngle: 0 });
}
function paint(m: Moving, motion: LocalMotion) {
  const old = m.last;
  const doors =
    motion.door !== old?.door ||
    motion.doorSide !== old.doorSide ||
    motion.serviceDoor !== old.serviceDoor;
  const rolling = motion.wheelAngle !== old?.wheelAngle;
  if (!doors && !rolling) return false;
  m.last = motion;
  if (!m.gpu) {
    paintFlat(m, motion);
    return true;
  }
  if (doors) {
    m.doors.clear();
    paintCoachLayer(m.doors, localDoors(m.parts, motion), m.palette, false);
  }
  if (rolling) {
    m.wheels.clear();
    paintCoachLayer(
      m.wheels,
      coachRotatedSpokes(m.parts, motion.wheelAngle, spoke),
      m.palette,
      false,
    );
  }
  return true;
}
export function updateLocal(car: Container, motion: LocalMotion) {
  const m = moving.get(car);
  if (!m) return false;
  return m.gpu ? gpuScope(() => paint(m, motion)) : paint(m, motion);
}

function paintFlat(m: Moving, motion: LocalMotion) {
  m.doors.clear();
  paintCoachLayer(
    m.doors,
    [
      ...m.parts.filter((p) => !spoke(p) && !entry(p)),
      ...localDoors(m.parts, motion),
      ...coachRotatedSpokes(m.parts, motion.wheelAngle, spoke),
    ],
    m.palette,
    m.flat,
  );
}
