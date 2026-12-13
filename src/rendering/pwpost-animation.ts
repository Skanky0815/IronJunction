import { poseRepeated } from './gpu/gpu-pose';
import { createCpuPwPost, updateCpuPwPost } from './pwpost-cpu-animation';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import type { PlacedPart } from './modular/assembly';
import type { Face } from './modular/mesh';
import { assemblyFaces } from './modular/mesh';
import { paintAssemblyFaces } from './modular/drawing';
import { paintCoachLayer } from './compartment-coach-paint';
import { gpuActive, gpuModelOf } from './gpu/gpu-routing';
import { placedPwPostParts, placedPwPostDoors } from './pwpost-model';
import { pwPostPalette } from './pwpost-drawing';
import { addPwPostLettering } from './pwpost-lettering';
import { spokePart } from './wheel-spokes';
import { paintDetails } from './gpu/gpu-details';
import { PWPOST } from './pwpost-spec';
export type PwPostMotion = {
  door: number;
  doorSide?: number;
  loaded: boolean;
  wheelAngle: number;
};
type Moving = {
  doors: ModelLayer;
  cargo: ModelLayer;
  wheels: ModelLayer;
  palette: MaterialPalette;
  angle: number;
  yaw: number;
  gpu: boolean;
  door: number;
  doorSide: number;
  phase: number;
  loaded: boolean;
};
const motions = new WeakMap<Container, Moving>();
const faces = new Map<string, Face[]>();
const isDoor = (p: PlacedPart) => p.id.startsWith('pwpost:door:');
const isWheel = (p: PlacedPart) => p.id.includes(':wheel-spokes:');
export function createAnimatedPwPost(materials: MaterialPalette, angle = 0) {
  if (!gpuActive()) return createCpuPwPost(materials, angle);
  const object = new Container({ label: 'vehicle:pwpost:model' });
  const palette = pwPostPalette(materials),
    gpu = gpuActive();
  const { body, cargo, doors, wheels } = layers(palette, gpu, angle);
  object.addChild(body, cargo, doors, wheels);
  addPwPostLettering(object, angle, false);
  motions.set(object, {
    doors,
    cargo,
    wheels,
    palette,
    angle,
    yaw: angle,
    gpu,
    door: 0,
    doorSide: 0,
    phase: 0,
    loaded: true,
  });
  updatePwPostMotion(object, { door: 0, loaded: false, wheelAngle: 0 });
  return object;
}
function layer(
  parts: PlacedPart[],
  palette: MaterialPalette,
  gpu: boolean,
  key: string,
) {
  const g = new ModelLayer({ label: 'pwpost-' + key });
  if (!gpu) {
    paintCoachLayer(g, parts, palette, false);
    return g;
  }
  let cached = faces.get(key);
  if (!cached) {
    cached = assemblyFaces(parts);
    faces.set(key, cached);
  }
  paintAssemblyFaces(g, cached, palette);
  return g;
}
export function orientPwPostMotion(object: Container, yaw: number) {
  const m = motions.get(object);
  if (m) m.yaw = yaw;
}
export function updatePwPostMotion(object: Container, motion: PwPostMotion) {
  const m = motions.get(object);
  if (!m) return updateCpuPwPost(object, motion);
  const door = Math.max(0, Math.min(1, motion.door)),
    side = motion.doorSide ?? 0,
    turned = door !== m.door || side !== m.doorSide;
  const changed =
    turned || motion.wheelAngle !== m.phase || motion.loaded !== m.loaded;
  if (turned) paintDoors(m, door, side);
  if (motion.wheelAngle !== m.phase) paintWheels(m, motion.wheelAngle);
  m.cargo.visible = motion.loaded;
  m.door = door;
  m.doorSide = side;
  m.phase = motion.wheelAngle;
  m.loaded = motion.loaded;
  return changed;
}
function paintDoors(m: Moving, door: number, side: number) {
  const parts = placedPwPostDoors(m.angle, door, side);
  if (m.gpu) {
    if (!poseRepeated(m.doors, parts, m.palette))
      paintAssemblyFaces(m.doors, assemblyFaces(parts), m.palette);
    gpuModelOf(m.doors)?.place(0, 0, m.yaw);
  } else {
    m.doors.clear();
    paintCoachLayer(m.doors, parts, m.palette, false);
  }
}
function paintWheels(m: Moving, phase: number) {
  const part = spokePart([-PWPOST.axleBase / 2, PWPOST.axleBase / 2], phase, 0);
  if (m.gpu) {
    paintDetails(m.wheels, [part], 0, 0.006);
    gpuModelOf(m.wheels)?.place(0, 0, m.yaw);
  } else {
    m.wheels.clear();
    paintCoachLayer(
      m.wheels,
      [{ ...part, position: part.origin, angle: m.angle }],
      {},
      false,
    );
  }
}

function layers(palette: MaterialPalette, gpu: boolean, angle: number) {
  const parts = placedPwPostParts(angle, 0, true);
  const body = layer(
    parts.filter(
      (p) => !isDoor(p) && !isWheel(p) && !p.id.startsWith('post-parcel:'),
    ),
    palette,
    gpu,
    'body',
  );
  const cargo = layer(
    parts.filter((p) => p.id.startsWith('post-parcel:')),
    palette,
    gpu,
    'cargo',
  );
  const doors = layer(parts.filter(isDoor), palette, gpu, 'doors');
  const wheels = layer(parts.filter(isWheel), palette, gpu, 'wheels');
  return { body, cargo, doors, wheels };
}
