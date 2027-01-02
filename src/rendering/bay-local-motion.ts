import { slideGci, gciTravel } from './el-gci';
import { bridgeParts, isBridge, sameBridges } from './local-gangway';
import type { ExpressGangways } from './express-coach-gangway';
import { POCKET_TRAVEL } from './pocket-end-door';
import type { CargoDoors } from '../simulation/cargo-doors';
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
type LocalMotion = CoachMotion & {
  bridges?: ExpressGangways;
  serviceDoor?: number;
  cargo?: CargoDoors;
  loaded?: boolean;
  parcels?: number;
};
const entry = (p: PlacedPart) =>
  p.id === 'local:partition' ||
  p.id.startsWith('local:load:') ||
  p.id.startsWith('local:freight:') ||
  p.id === 'local:service' ||
  p.id.startsWith('local:door:') ||
  p.id.startsWith('local:gate:');
function passageTravel(parts: PlacedPart[]) {
  if (parts.some((p) => p.id === 'local:door-track:1'))
    return (e: number) => e * POCKET_TRAVEL;
  if (parts.some((p) => p.id === 'local:partition'))
    return (e: number) => (e > 0 ? 0.74 : 0.58);
  const travel = parts.some((p) => p.id === 'local:load:1') ? 0.81 : 0.68;
  return () => travel;
}
export function localDoors(parts: PlacedPart[], motion: LocalMotion) {
  const travel = passageTravel(parts);
  const hinged = parts.some((p) => p.id === 'local:door-frame:1');
  const cargo = motion.cargo ?? motion;
  const t = motion.doorSide ? Math.min(1, Math.max(0, motion.door)) : 0;
  return parts.filter(entry).map((p) => {
    const [, kind, end, side] = p.id.split(':');
    const shift = (x: number, y = 0) =>
      x || y
        ? { ...p, position: transform(point(x, y), p.position, p.angle) }
        : p;
    if (kind === 'load' || kind === 'freight') return cargoLeaf(p, cargo);
    if (kind === 'service') return shift(-0.66 * (motion.serviceDoor ?? t));
    if (kind === 'partition')
      return shift(0, -0.72 * (motion.serviceDoor ?? 0));
    if (kind === 'door')
      return hinged
        ? { ...p, angle: p.angle + (t * Math.PI) / 2 }
        : shift(0, -travel(Number(end)) * t);
    if (Number(side) !== motion.doorSide) return p;
    return {
      ...p,
      angle: p.angle - (Number(end) * Number(side) * t * Math.PI) / 2,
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
const fixed = (p: PlacedPart) =>
  !isBridge(p) && !spoke(p) && !entry(p) && !p.id.startsWith('local:parcels:');
function movingParts(parts: PlacedPart[], motion: LocalMotion) {
  const doors = localDoors(parts, motion).concat(
    bridgeParts(parts, motion.bridges),
  );
  return motion.loaded
    ? doors.concat(
        parts
          .filter((p) =>
            p.id.startsWith(
              motion.cargo?.room
                ? 'local:parcels:old:' + motion.cargo.room + ':'
                : 'local:parcels:',
            ),
          )
          .slice(0, motion.parcels),
      )
    : doors;
}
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
    car.addChild(coachLayer(parts.filter(fixed), palette, false), m.wheels);
  car.addChild(m.doors);
  updateLocal(car, { door: 0, doorSide: 0, wheelAngle: 0 });
}
function changedDoors(motion: LocalMotion, old?: LocalMotion) {
  return (
    motion.door !== old?.door ||
    motion.doorSide !== old.doorSide ||
    motion.serviceDoor !== old.serviceDoor ||
    motion.loaded !== old.loaded ||
    motion.parcels !== old.parcels ||
    !sameBridges(motion.bridges, old.bridges) ||
    motion.cargo?.room !== old.cargo?.room ||
    motion.cargo?.door !== old.cargo?.door ||
    motion.cargo?.doorSide !== old.cargo?.doorSide
  );
}
function paint(m: Moving, motion: LocalMotion) {
  const doors = changedDoors(motion, m.last);
  const rolling = motion.wheelAngle !== m.last?.wheelAngle;
  if (!doors && !rolling) return false;
  m.last = motion;
  if (!m.gpu) {
    paintFlat(m, motion);
    return true;
  }
  if (doors) {
    m.doors.clear();
    paintCoachLayer(m.doors, movingParts(m.parts, motion), m.palette, false);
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
  if (changedDoors(motion, m.last))
    slideGci(
      car,
      motion.cargo?.door ?? motion.door,
      motion.cargo?.doorSide ?? motion.doorSide,
    );
  return m.gpu ? gpuScope(() => paint(m, motion)) : paint(m, motion);
}

function paintFlat(m: Moving, motion: LocalMotion) {
  m.doors.clear();
  paintCoachLayer(
    m.doors,
    [
      ...m.parts.filter(fixed),
      ...movingParts(m.parts, motion),
      ...coachRotatedSpokes(m.parts, motion.wheelAngle, spoke),
    ],
    m.palette,
    m.flat,
  );
}

function cargoLeaf(p: PlacedPart, cargo: CargoDoors) {
  if (cargo.room && !p.id.endsWith(':' + cargo.room)) return p;
  const [, kind, end, side] = p.id.split(':');
  if ((cargo.doorSide && Number(end) !== cargo.doorSide) || !cargo.door)
    return p;
  if (kind === 'freight')
    return {
      ...p,
      angle: p.angle - (Number(end) * Number(side) * cargo.door * Math.PI) / 2,
    };
  const dx = side === 'gci' ? gciTravel : side ? Number(side) * 1.25 : -1.59;
  return {
    ...p,
    position: transform(point(dx * cargo.door), p.position, p.angle),
  };
}
