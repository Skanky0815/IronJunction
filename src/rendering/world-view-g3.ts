import { hasG12Chassis, g12Region } from '../shared/g12-family';
import { g12Extension } from '../shared/g12-geometry';
import { g12 } from './g12-spec';
import { createGameG12, gameG12Drawing } from './g12-drawing';
import { S1 } from '../shared/s1-geometry';
import { S3, S6, S10, S101 } from '../shared/s3-geometry';
import type { S1Motion } from './s1-model';
import { createS1 } from './s1-drawing';
import {
  createS3,
  createS4,
  createS51,
  createS52,
  createS6,
  createS10,
  createS101,
} from './s3-drawing';
import { createG10l } from './g10l-drawing';
import { G10L } from '../shared/g10l-geometry';
import { SERVICE_DURATION } from '../simulation/service';
import { workshopTiming, updateWorkshop } from './workshop-animation';
import { publishGearPhase } from './gear-phase';
import { plateKey, seatLoco } from './loco-plate-lettering';
import type { Container } from './scene';
import type { GameState, Vehicle } from '../shared/types';
import { renderPartPoses } from './vehicle-grade';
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
type Pose = ReturnType<typeof renderPartPoses>[number] & { partId: G3PartId };

export function createWorldG3(materials: MaterialPalette) {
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

const modelKey = (v: Vehicle) =>
  v.model === 'Preußische S 6'
    ? 's6'
    : v.model === 'Preußische S 10'
      ? 's10'
      : v.model === 'Preußische S 10.1'
        ? 's101'
        : v.model === 'Preußische S 5.2'
          ? 's52'
          : v.model === 'Preußische S 5.1'
            ? 's51'
            : v.model === 'Preußische S 4'
              ? 's4'
              : v.model === 'Preußische S 3'
                ? 's3'
                : v.model === 'Preußische S 1'
                  ? 's1'
                  : v.model === 'Preußische G 10'
                    ? 'g10l'
                    : hasG12Chassis(v.model)
                      ? 'g12'
                      : 'g3';
const models = {
  g12: { draw: createGameG12, radius: g12.radius },
  s1: { draw: createS1, radius: S1.radius },
  s6: { draw: createS6, radius: S6.radius },
  s10: { draw: createS10, radius: S10.radius },
  s101: { draw: createS101, radius: S101.radius },
  s52: { draw: createS52, radius: S3.radius },
  s51: { draw: createS51, radius: S3.radius },
  s4: { draw: createS4, radius: S3.radius },
  s3: { draw: createS3, radius: S3.radius },
  g10l: { draw: createG10l, radius: G10L.radius },
  g3: { draw: createG3, radius: G3.radius },
};

function placePart(
  pool: DisplayPool<Container>,
  v: Vehicle,
  selected: boolean,
  pose: Pose,
  materials: MaterialPalette,
  entries: Map<string, Entry>,
) {
  const key = modelKey(v);
  const gpu = gpuActive(),
    angle = gpu ? 0 : g10Direction(pose.angle),
    id = `${v.id}/${pose.partId}`;
  const object = pool.take(
    id,
    `${key}:${v.model}:${pose.partId}:${angle}:${plateKey(v.number)}`,
    () => build(v, pose.partId, angle, materials, entries),
  );
  seatLoco(object, pose, v.number);
  if (gpu)
    turnObject(object, pose.angle, {
      label: key + '-selection',
      draw: (a) => g3Selection(a, pose.partId, key, g12Extension(v)),
    });
  object.getChildByLabel(key + '-selection')!.visible = selected;
}

function build(
  v: Vehicle,
  partId: G3PartId,
  angle: number,
  materials: MaterialPalette,
  entries: Map<string, Entry>,
) {
  const id = `${v.id}/${partId}`,
    key = modelKey(v),
    draw =
      key === 'g12'
        ? gameG12Drawing(g12Region(v.model), v.model)
        : models[key].draw,
    object = draw(materials, angle, false, partId, v.number);
  object.addChild(g3Selection(angle, partId, key, g12Extension(v)));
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
    const m = p8GameMotion(e.motion, v, s, models[modelKey(v)].radius);
    const pose =
      modelKey(v).startsWith('s') || modelKey(v) === 'g12'
        ? s1GamePose(s, v.id, e.partId, m)
        : { rotation: m.phase, water: m.water };
    const key = JSON.stringify(pose);
    changed ||= key !== e.key;
    e.key = key;
    e.motion = m;
    publishGearPhase(e.vehicleId, m.phase);
    updateG3Animation(e.object, pose);
  }
  return changed;
}

export function s1GamePose(
  s: GameState,
  id: string,
  part: G3PartId,
  m: P8GameMotion,
): S1Motion {
  const rotation = m.phase;
  const train = s.consists.find((c) => c.vehicleIds[0] === id);
  if (part === 'tender') return { rotation, water: train ? m.water : 0 };
  const service = train?.service;
  if (service?.kind === 'sand' && !m.speed) {
    const t = Math.max(
      0,
      Math.min(
        1,
        service.remaining / 2.5,
        (SERVICE_DURATION.sand - service.remaining) / 2.5,
      ),
    );
    return { rotation, sand: t * t * (3 - 2 * t) };
  }
  return { rotation, timing: workshopTiming(s, id) ?? undefined };
}
