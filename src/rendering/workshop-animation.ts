import { workshopMaterials } from './workshop-materials';
import { type Container } from './scene';
import { ModelLayer } from './model-layer';
import type { GameState } from '../shared/types';
import { SMOKEBOX_TRACK } from '../simulation/service-spans';
import { locate } from '../simulation/track';
import { MAINTENANCE } from '../simulation/maintenance';
import { SERVICE_DURATION } from '../simulation/service';
import type { MaterialPalette } from './coal-materials';
import type { PlacedPart } from './modular/assembly';
import { poseAssembly } from './gpu/gpu-pose';
import { paintAssemblyFaces } from './modular/drawing';
import { assemblyFaces } from './modular/mesh';
import { workshopMotion, workshopParts } from './workshop-model';

export const fixedBoilerPart = (p: PlacedPart) =>
  !p.id.endsWith(':smokebox-door');
const workshops = new WeakMap<
  Container,
  (elapsed: number, remaining: number) => boolean
>();

export function attachWorkshop(
  object: Container,
  parts: PlacedPart[],
  materials: MaterialPalette,
) {
  const door = parts.find((p) => !fixedBoilerPart(p));
  if (!door) return;
  const g = object.addChild(new ModelLayer());
  const palette = workshopMaterials(materials);
  let last = -1;
  function paint(elapsed: number, remaining: number) {
    if (last === remaining) return false;
    last = remaining;
    const frame =
      remaining > 0
        ? workshopParts(door!, workshopMotion(elapsed, remaining))
        : [door!];
    if (remaining <= 0 || !poseAssembly(g, frame, palette))
      paintAssemblyFaces(g, assemblyFaces(frame), palette);
    return true;
  }
  workshops.set(object, paint);
  paint(0, 0);
}
export function previewWorkshop(
  object: Container,
  elapsed: number,
  remaining: number,
) {
  workshops.get(object)?.(elapsed, remaining);
}
export function updateWorkshop(object: Container, s: GameState, id: string) {
  const paint = workshops.get(object);
  if (!paint) return false;
  const timing = workshopTiming(s, id);
  return timing ? paint(timing.elapsed, timing.remaining) : paint(0, 0);
}
export function workshopTiming(s: GameState, id: string) {
  const train = s.consists.find((c) => c.vehicleIds[0] === id);
  if (
    !train ||
    train.service?.kind !== 'repair' ||
    locate(s.network, train.path, train.head).edgeId !== SMOKEBOX_TRACK
  )
    return null;
  const service = train.service;
  const duration = service.maintenance
    ? MAINTENANCE.duration
    : SERVICE_DURATION.repair;
  return {
    elapsed: duration - service.remaining,
    remaining: service.remaining,
  };
}
