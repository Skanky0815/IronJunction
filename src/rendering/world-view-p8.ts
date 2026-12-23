import { updateWorkshop } from './workshop-animation';
import { publishGearPhase } from './gear-phase';
import { plateKey, seatLoco } from './loco-plate-lettering';
import { p8TrackMotion } from './p8-track';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import type { Container } from './scene';
import type { GameState, Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import { vehiclePartPoses } from '../simulation/vehicle-part-poses';
import { createP8 } from './p8-drawing';
import { updateP8Animation } from './p8-animation';
import { p8Selection } from './p8-selection';
import { g10Direction } from './g10-vehicle-layout';
import { initialP8Motion, p8GameMotion } from './p8-game-motion';
import type { P8GameMotion } from './p8-game-motion';
type PartId = 'engine' | 'tender';
type Entry = {
  object: Container;
  motion: P8GameMotion;
  key: string;
  vehicleId: string;
  partId: PartId;
};
export function createWorldP8(materials: MaterialPalette) {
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
function drawPart(
  materials: MaterialPalette,
  angle: number,
  part: PartId,
  v: Vehicle,
) {
  return createP8(
    materials,
    angle,
    false,
    part,
    v.number,
    v.administration === 'baden',
  );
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
    `p8:${v.administration}:${pose.partId}:${angle}:${plateKey(v.number)}`,
    () => {
      const object = drawPart(materials, angle, pose.partId, v),
        motion = entries.get(id)?.motion ?? initialP8Motion(v);
      object.addChild(selection(angle, pose.partId));
      entries.set(id, makeEntry(object, motion, v.id, pose.partId));
      return object;
    },
  );
  seatLoco(object, pose, v.number);
  if (gpu)
    turnObject(object, pose.angle, {
      label: 'p8-selection',
      draw: (a) => selection(a, pose.partId),
    });
  object.getChildByLabel('p8-selection')!.visible = selected;
}
function makeEntry(
  object: Container,
  motion: P8GameMotion,
  vehicleId: string,
  partId: PartId,
): Entry {
  return { object, motion, key: '', vehicleId, partId };
}
const selection = p8Selection;

function updateEntries(entries: Map<string, Entry>, s: GameState) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = s.vehicles[e.vehicleId];
    if (e.object.destroyed || !v) {
      entries.delete(id);
      continue;
    }
    if (updateWorkshop(e.object, s, v.id)) changed = true;
    const m = p8GameMotion(e.motion, v, s);
    const pose = {
      rotation: m.phase,
      sand: 0,
      water: m.water,
      ...p8TrackMotion(s, v, e.partId),
    };
    const key = JSON.stringify(pose);
    changed ||= key !== e.key;
    e.key = key;
    e.motion = m;
    publishGearPhase(e.vehicleId, m.phase);
    updateP8Animation(e.object, pose);
  }
  return changed;
}
