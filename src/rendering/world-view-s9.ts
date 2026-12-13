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
import { updateS9Animation } from './s9-animation';
import { createS9 } from './s9-drawing';
import { S9 } from './s9-spec';
import { s9TrackMotion } from './s9-track';
import { s9Selection, type S9PartId } from './s9-vehicle';

type Entry = {
  object: Container;
  motion: P8GameMotion;
  key: string;
  vehicleId: string;
  partId: S9PartId;
};
type Pose = ReturnType<typeof vehiclePartPoses>[number] & { partId: S9PartId };

export function createWorldS9(materials: MaterialPalette) {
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
    `s9:${pose.partId}:${angle}:${plateKey(v.number)}`,
    () => build(v, pose.partId, angle, materials, entries),
  );
  seatLoco(object, pose, v.number);
  if (gpu)
    turnObject(object, pose.angle, {
      label: 's9-selection',
      draw: (a) => s9Selection(a, pose.partId),
    });
  object.getChildByLabel('s9-selection')!.visible = selected;
}

function build(
  v: Vehicle,
  partId: S9PartId,
  angle: number,
  materials: MaterialPalette,
  entries: Map<string, Entry>,
) {
  const id = `${v.id}/${partId}`,
    object = createS9(materials, angle, false, partId, v.number);
  object.addChild(s9Selection(angle, partId));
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
    const m = p8GameMotion(e.motion, v, s, S9.radius);
    const pose = {
      rotation: m.phase,
      water: m.water,
      ...s9TrackMotion(s, v, e.partId),
    };
    const key = JSON.stringify(pose);
    changed ||= key !== e.key;
    e.key = key;
    e.motion = m;
    publishGearPhase(e.vehicleId, m.phase);
    updateS9Animation(e.object, pose);
  }
  return changed;
}
