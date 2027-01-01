import { goodsVariant, type GoodsVariant } from '../shared/g9-geometry';
import { SERVICE_DURATION } from '../simulation/service';

import { updateWorkshop } from './workshop-animation';
import { publishGearPhase } from './gear-phase';
import { plateKey, seatLoco } from './loco-plate-lettering';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import type { Container } from './scene';
import type { GameState, Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import { renderPartPoses } from './vehicle-grade';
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
      for (const pose of renderPartPoses(s, v.id)) {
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
  pose: ReturnType<typeof renderPartPoses>[number] & { partId: PartId },
  materials: MaterialPalette,
  entries: Map<string, Entry>,
) {
  const short = goodsVariant(v.model);
  const part = pose.partId,
    number = v.number;
  const gpu = gpuActive(),
    angle = gpu ? 0 : g10Direction(pose.angle),
    id = `${v.id}/${pose.partId}`;
  const object = pool.take(
    id,
    `${v.model}:${part}:${angle}:${plateKey(v.number)}`,
    () => {
      const el = v.model === 'Elsaß-Lothringische G 8.1';
      const args = [materials, angle, false, part, number, short, el] as const;
      const object = createG81(...args);
      const motion = entries.get(id)?.motion ?? initialG81Motion(v);
      object.addChild(selection(angle, pose.partId, short));
      entries.set(id, { object, motion, key: '', vehicleId: v.id });
      return object;
    },
  );
  seatLoco(object, pose, v.number);
  showSelection(object, pose.angle, part, short, selected);
}
function showSelection(
  object: Container,
  angle: number,
  part: PartId,
  short: GoodsVariant,
  selected: boolean,
) {
  if (gpuActive())
    turnObject(object, angle, {
      label: 'g81-selection',
      draw: (a) => selection(a, part, short),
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
      pose = servicePose(s, v.id, m),
      key = [Math.round((m.phase * 180) / Math.PI), pose.water, pose.sand].join(
        ':',
      );
    changed ||= key !== e.key;
    e.key = key;
    e.motion = m;
    publishGearPhase(e.vehicleId, m.phase);
    updateG81Animation(e.object, pose, s.paused || !m.speed);
  }
  return changed;
}

function servicePose(s: GameState, id: string, m: G81GameMotion) {
  const service = s.consists.find((c) => c.vehicleIds.includes(id))?.service;
  const pose = { rotation: m.phase, sand: 0, water: 0 };
  if (
    !m.speed &&
    service &&
    (service.kind === 'sand' || service.kind === 'water')
  ) {
    const t = Math.max(
      0,
      Math.min(
        1,
        service.remaining / 2.5,
        (SERVICE_DURATION[service.kind] - service.remaining) / 2.5,
      ),
    );
    pose[service.kind] = t * t * (3 - 2 * t);
  }
  return pose;
}
