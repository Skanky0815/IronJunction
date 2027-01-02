import { coachLayer } from '../rendering/compartment-coach-paint';
import { bayPost, oldPost } from '../shared/bay-local-spec';
import { updateLocal } from '../rendering/bay-local-motion';
import { updatePost } from '../rendering/bay-post-drawing';
import { FILL_STEPS, gangParts } from '../rendering/unload-gang-model';
import { personnelDrawing } from '../rendering/personnel-drawing';
import { gpuScope } from '../rendering/gpu/gpu-routing';
import { point, transform } from '../rendering/modular/assembly';
import type { Container } from '../rendering/scene';
import type { CoachMotion } from '../rendering/compartment-coach-motion';
import { objectPreview, type PreviewSpec } from './asset-lab-preview-model';
import type { LabAsset, LabState } from './asset-lab-state';
import { coachPreviewSpec } from './asset-lab-coach-preview';

export function localPostSpec(gwl = false): PreviewSpec {
  const spec = coachPreviewSpec();
  spec.title = gwl
    ? 'GwL · Gepäckverladung, Bühnen und Radlauf'
    : 'PwPostL · Postverladung, Bühne und Radlauf';
  spec.states.push(
    { value: 'reverseRolling', label: 'Räder rückwärts' },
    { value: 'full', label: 'Beladen mit Personal' },
    { value: 'empty', label: 'Entladen mit Personal' },
    { value: 'hatchOpen', label: 'Bühne und Stirntüren öffnen' },
    { value: 'hatchClosed', label: 'Bühne und Stirntüren schließen' },
  );
  return spec;
}
export function previewLocalPost(
  car: Container,
  a: LabAsset,
  state: LabState,
  motion: CoachMotion,
) {
  const { value, elapsed } = objectPreview(state, a);
  const t = (elapsed ?? 0) / 8;
  const work = value === 'full' || value === 'empty';
  const entry = value === 'hatchOpen' || value === 'hatchClosed';
  const reverse = value === 'reverseRolling';

  const door = work ? workDoor(t) : reverse || entry ? 0 : motion.door;
  const loaded = work
    ? value === 'full'
      ? t >= 0.5
      : t < 0.5
    : a.kind.endsWith('inside') || door > 0;
  const wheelAngle = reverse ? t * 10.4 : motion.wheelAngle;
  const entryDoor = entry ? opening(value, motion.door) : 0;
  const side = motion.doorSide;
  const progress = value === 'full' ? 1 - t : t;
  const count = work && door > 0.9 ? Math.ceil(progress * FILL_STEPS) : 0;
  previewCrew(car, a, count, side);
  const doors = { door: entryDoor, doorSide: side, wheelAngle },
    cargo = previewCargo(door, side, work, a);
  if (!a.kind.startsWith('local:pwpostl:'))
    updateLocal(car, { ...doors, loaded, cargo });
  else updatePost(car, doors, loaded, cargo);
}
function previewCargo(door: number, side: number, work: boolean, a: LabAsset) {
  return {
    door,
    doorSide: side,
    ...(work && a.kind.startsWith('local:oldPost:')
      ? { room: 1 as const }
      : {}),
  };
}
function opening(value: string, t: number) {
  return value === 'hatchClosed' ? 1 - t : t;
}
function workDoor(t: number) {
  const ramp = Math.max(0, Math.min(1, 4 * t, 4 * (1 - t)));
  return ramp * ramp * (3 - 2 * ramp);
}
const workers = new WeakMap<Container, { crew: Container; count: number }>();
function previewCrew(car: Container, a: LabAsset, count: number, side: number) {
  const old = workers.get(car);
  if (old?.count === count) return;
  old?.crew.destroy({ children: true });
  workers.delete(car);
  if (!count) return;
  const parts = gangParts('brakeman', 'parcels', false, count / FILL_STEPS);
  const draw = () =>
    personnelDrawing(parts, a.angle + (side < 0 ? Math.PI : 0), 'post-crew');
  const crew =
    a.kind.endsWith('side') || a.kind.endsWith('back')
      ? coachLayer(parts, {}, true)
      : gpuScope(draw);
  crew.label = 'post-crew';
  const center = crewCenter(a);
  crew.position.set(center.x, center.y);
  car.addChild(crew);
  workers.set(car, { crew, count });
}

function crewCenter(a: LabAsset) {
  return transform(
    point(
      a.kind.startsWith('local:oldPost:')
        ? oldPost.doorOffset
        : a.kind.startsWith('local:prPwi99:')
          ? 0.84
          : a.kind.startsWith('local:prPPost86:')
            ? 1.71
            : a.kind.startsWith('local:pwpostl:')
              ? bayPost.door
              : 0,
    ),
    point(),
    a.angle,
  );
}
