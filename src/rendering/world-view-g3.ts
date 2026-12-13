import { updateWorkshop } from './workshop-animation';
import { publishGearPhase } from './gear-phase';
import { plateKey, seatLoco } from './loco-plate-lettering';
import type { Container } from 'pixi.js';
import type { GameState, Vehicle } from '../shared/types';
import { vehiclePartPoses } from '../simulation/vehicle-part-poses';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import { g10Direction } from './g10-vehicle-layout';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { initialP8Motion, p8GameMotion } from './p8-game-motion';
import type { P8GameMotion } from './p8-game-motion';
import { updateG3Animation } from './g3-animation';
import { createG3 } from './g3-drawing';
import { G3 } from './g3-spec';
import { g3Selection, type G3PartId } from './g3-vehicle';

type Entry = {
  object: Container;
  motion: P8GameMotion;
  key: string;
  vehicleId: string;
  partId: G3PartId;
};
type Pose = ReturnType<typeof vehiclePartPoses>[number] & { partId: G3PartId };

export function createWorldG3(materials: MaterialPalette) {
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
  pose: Pose,
  materials: MaterialPalette,
  entries: Map<string, Entry>,
) {
  const gpu = gpuActive(),
    angle = gpu ? 0 : g10Direction(pose.angle),
    id = `${v.id}/${pose.partId}`;
  const object = pool.take(
    id,
    `g3:${pose.partId}:${angle}:${plateKey(v.number)}`,
    () => build(v, pose.partId, angle, materials, entries),
  );
  seatLoco(object, pose, v.number);
  if (gpu)
    turnObject(object, pose.angle, {
      label: 'g3-selection',
      draw: (a) => g3Selection(a, pose.partId),
    });
  object.getChildByLabel('g3-selection')!.visible = selected;
}

function build(
  v: Vehicle,
  partId: G3PartId,
  angle: number,
  materials: MaterialPalette,
  entries: Map<string, Entry>,
) {
  const id = `${v.id}/${partId}`,
    object = createG3(materials, angle, false, partId, v.number);
  object.addChild(g3Selection(angle, partId));
  const motion = entries.get(id)?.motion ?? initialP8Motion(v);
  entries.set(id, { object, motion, key: '', vehicleId: v.id, partId });
  return object;
}

function updateEntries(entries: Map<string, Entry>, s: GameState) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = s.vehicles[e.vehicleId];
    if (e.object.destroyed || !v) {
      entries.delete(id);
      continue;
    }
    if (updateWorkshop(e.object, s, v.id)) changed = true;
    const m = p8GameMotion(e.motion, v, s, G3.radius);
    const pose = { rotation: m.phase, water: m.water };
    const key = JSON.stringify(pose);
    changed ||= key !== e.key;
    e.key = key;
    e.motion = m;
    publishGearPhase(e.vehicleId, m.phase);
    updateG3Animation(e.object, pose);
  }
  return changed;
}
