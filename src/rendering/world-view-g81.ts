import { updateWorkshop } from './workshop-animation';
import { publishGearPhase } from './gear-phase';
import { plateKey, seatLoco } from './loco-plate-lettering';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import type { Container } from './scene';
import type { GameState, Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import { vehiclePartPoses } from '../simulation/vehicle-part-poses';
import { createG81 } from './g81-drawing';
import { updateG81Animation } from './g81-animation';
import { g81Selection } from './g81-selection';
import { g10Direction } from './g10-vehicle-layout';
import { initialG81Motion, g81GameMotion } from './g81-game-motion';
import type { G81GameMotion } from './g81-game-motion';
type PartId = 'engine' | 'tender';
type Entry = {
  object: Container;
  motion: G81GameMotion;
  key: string;
  vehicleId: string;
};
export function createWorldG81(materials: MaterialPalette) {
  const entries = new Map<string, Entry>();
  return {
    place(
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      s: GameState,
    ) {
      for (const pose of vehiclePartPoses(s, v.id)) {
        if (pose.partId === 'body' || pose.offstage) continue;
        placePart(
          pool,
          v,
          selected,
          { ...pose, partId: pose.partId },
          materials,
          entries,
        );
      }
    },
    update(s: GameState) {
      return updateEntries(entries, s);
    },
  };
}
function placePart(
  pool: DisplayPool<Container>,
  v: Vehicle,
  selected: boolean,
  pose: ReturnType<typeof vehiclePartPoses>[number] & { partId: PartId },
  materials: MaterialPalette,
  entries: Map<string, Entry>,
) {
  const gpu = gpuActive(),
    angle = gpu ? 0 : g10Direction(pose.angle),
    id = `${v.id}/${pose.partId}`;
  const object = pool.take(
    id,
    `g81:${pose.partId}:${angle}:${plateKey(v.number)}`,
    () => {
      const object = createG81(materials, angle, false, pose.partId, v.number),
        motion = entries.get(id)?.motion ?? initialG81Motion(v);
      object.addChild(selection(angle, pose.partId));
      entries.set(id, { object, motion, key: '', vehicleId: v.id });
      return object;
    },
  );
  seatLoco(object, pose, v.number);
  if (gpu)
    turnObject(object, pose.angle, {
      label: 'g81-selection',
      draw: (a) => selection(a, pose.partId),
    });
  object.getChildByLabel('g81-selection')!.visible = selected;
}
const selection = g81Selection;

function updateEntries(entries: Map<string, Entry>, s: GameState) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = s.vehicles[e.vehicleId];
    if (e.object.destroyed || !v) {
      entries.delete(id);
      continue;
    }
    if (updateWorkshop(e.object, s, v.id)) changed = true;
    const m = g81GameMotion(e.motion, v, s),
      key = String(Math.round((m.phase * 180) / Math.PI));
    changed ||= key !== e.key;
    e.key = key;
    e.motion = m;
    publishGearPhase(e.vehicleId, m.phase);
    updateG81Animation(
      e.object,
      { rotation: m.phase, sand: 0 },
      s.paused || !m.speed,
    );
  }
  return changed;
}
