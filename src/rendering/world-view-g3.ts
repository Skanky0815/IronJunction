import { isP42, p42Key } from '../shared/p42-family';
import { hasG12Chassis, g12Region } from '../shared/g12-family';
import { g12Extension } from '../shared/g12-geometry';
import { g12 } from './g12-spec';
import { createGameG12, gameG12Drawing } from './g12-drawing';
import {
  S1,
  P31,
  G1,
  G2,
  G41,
  G42,
  G43,
  G51,
  G54,
  P1,
  P2,
  P2M,
  P32,
} from '../shared/s1-geometry';
import {
  P41,
  VIIIV1,
  S2,
  S7,
  P7,
  P10,
  P6,
  XIIH2,
  P42,
  S3,
  S6,
  S10,
  S102,
  S101,
} from '../shared/s3-geometry';
import type { S1Motion } from './s1-model';
import {
  createS1,
  createP31M,
  createP31,
  createG1,
  createG2,
  createG41,
  createG42,
  createG43,
  createG51,
  createG54,
  createP1,
  createP2,
  createP2M,
  createP32,
} from './s1-drawing';
import {
  createS3,
  createS3El,
  createS4El,
  createS4,
  createS51,
  createS5El,
  createP42,
  regionalP42,
  createVIIIV1,
  createS2,
  createS7,
  createP7,
  createP10,
  createP6,
  createXIIH2,
  createP41,
  createP41O,
  createS52O,
  createS3O,
  createS52,
  createS6,
  createS10,
  createS102,
  createS101El,
  createBorries,
  createS101,
} from './s3-drawing';
import { createG10l, createG10El } from './g10l-drawing';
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
import { createG3, createG3El, createG3M } from './g3-drawing';
import { G3, G3M_RADIUS } from './g3-spec';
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

const modelKeys = {
  'Preußische G 1': 'g1',
  'Preußische G 2': 'g2',
  'Preußische G 4.1': 'g41',
  'Preußische G 4.2': 'g42',
  'Preußische G 4.3': 'g43',
  'Preußische G 5.1': 'g51',
  'Preußische G 5.4': 'g54',
  'Preußische P 1': 'p1',
  'Preußische P 2': 'p2',
  'Mecklenburgische P 2': 'p2m',
  'Preußische P 3.2': 'p32',
  'Preußische P 3.1': 'p31',
  'Mecklenburgische P 3.1': 'p31',
  'Preußische S 6': 's6',
  'Preußische S 10': 's10',
  'Preußische S 10.2': 's102',
  'Preußische S 10.1': 's101',
  'Elsaß-Lothringische S 10.1': 's101',
  'Elsaß-Lothringische S 10.1 von Borries': 's101',
  'Sächsische VIII V1': 'viiiv1',
  'Preußische S 2': 's2',
  'Preußische S 7': 's7',
  'Preußische P 7': 'p7',
  'Preußische P 10': 'p10',
  'Preußische P 6': 'p6',
  'Sächsische XII H2': 'xiih2',
  'Preußische P 4.1': 'p41',
  'Oldenburgische P 4.1': 'p41o',
  'Oldenburgische S 5.2': 's52o',
  'Oldenburgische S 3': 's3o',
  'Preußische S 5.2': 's52',
  'Preußische S 5.1': 's51',
  'Elsaß-Lothringische S 5': 's51',
  'Preußische S 4': 's4',
  'Elsaß-Lothringische S 3': 's3',
  'Elsaß-Lothringische S 4': 's3',
  'Preußische S 3': 's3',
  'Preußische S 1': 's1',
  'Elsaß-Lothringische G 10': 'g10l',
  'Preußische G 10': 'g10l',
} as const;
function modelKey(v: Vehicle) {
  if (isP42(v.model)) return 'p42';
  if (hasG12Chassis(v.model)) return 'g12';
  return modelKeys[v.model as keyof typeof modelKeys] ?? 'g3';
}
const models = {
  g12: { draw: createGameG12, radius: g12.radius },
  p31: { draw: createP31, radius: P31.radius },
  p2m: { draw: createP2M, radius: P2M.radius },
  g1: { draw: createG1, radius: G1.radius },
  g2: { draw: createG2, radius: G2.radius },
  g41: { draw: createG41, radius: G41.radius },
  g42: { draw: createG42, radius: G42.radius },
  g43: { draw: createG43, radius: G43.radius },
  g51: { draw: createG51, radius: G51.radius },
  g54: { draw: createG54, radius: G54.radius },
  p1: { draw: createP1, radius: P1.radius },
  p2: { draw: createP2, radius: P2.radius },
  p32: { draw: createP32, radius: P32.radius },
  s1: { draw: createS1, radius: S1.radius },
  s6: { draw: createS6, radius: S6.radius },
  s102: { draw: createS102, radius: S102.radius },
  s10: { draw: createS10, radius: S10.radius },
  s101: { draw: createS101, radius: S101.radius },
  p42: { draw: createP42, radius: P42.radius },
  viiiv1: { draw: createVIIIV1, radius: VIIIV1.radius },
  s2: { draw: createS2, radius: S2.radius },
  s7: { draw: createS7, radius: S7.radius },
  p7: { draw: createP7, radius: P7.radius },
  p10: { draw: createP10, radius: P10.radius },
  p6: { draw: createP6, radius: P6.radius },
  xiih2: { draw: createXIIH2, radius: XIIH2.radius },
  p41: { draw: createP41, radius: P41.radius },
  p41o: { draw: createP41O, radius: P41.radius },
  s52o: { draw: createS52O, radius: S3.radius },
  s3o: { draw: createS3O, radius: S3.radius },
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
    `${key}:${v.model}:${pose.partId}:${angle}:${key === 's52o' ? v.number : plateKey(v.number)}`,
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

function drawing(v: Vehicle, key: ReturnType<typeof modelKey>) {
  if (v.model === 'Elsaß-Lothringische S 5') return createS5El;
  if (v.model === 'Elsaß-Lothringische S 10.1') return createS101El;
  if (v.model === 'Elsaß-Lothringische S 10.1 von Borries')
    return createBorries;
  if (v.model === 'Mecklenburgische P 3.1') return createP31M;
  return v.model === 'Mecklenburgische G 3'
    ? createG3M
    : v.model === 'Elsaß-Lothringische G 3'
      ? createG3El
      : v.model === 'Elsaß-Lothringische G 10'
        ? createG10El
        : key === 'g12'
          ? gameG12Drawing(g12Region(v.model), v.model)
          : key === 'p42'
            ? regionalP42(p42Key(v.model) ?? 'p42')
            : v.model === 'Elsaß-Lothringische S 3'
              ? createS3El
              : v.model === 'Elsaß-Lothringische S 4'
                ? createS4El
                : models[key].draw;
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
    draw = drawing(v, key),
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
    const m = p8GameMotion(
      e.motion,
      v,
      s,
      v.model === 'Mecklenburgische G 3'
        ? G3M_RADIUS
        : models[modelKey(v)].radius,
    );
    const pose = !['g3', 'g10l'].includes(modelKey(v))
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
