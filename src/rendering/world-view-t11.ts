import { bogieTrackPose } from './cc-track-pose';
import { cityLayouts, cityKey } from './t11-layout';
import { withDetail } from './modular/shape-detail';
import { updateWorkshop } from './workshop-animation';
import { publishGearPhase } from './gear-phase';
import { plateKey, seatLoco } from './loco-plate-lettering';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { Graphics } from './scene';
import type { Container } from './scene';
import type { GameState, Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import type { VehiclePose } from './vehicle-layout';
import { createT11 } from './t11-drawing';
import { updateT11Animation } from './t11-animation';
import { t11VehicleBounds } from './t11-vehicle';
import { g10Direction } from './g10-vehicle-layout';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
import { initialT11Motion, t11GameMotion } from './t11-game-motion';
import type { T11GameMotion } from './t11-game-motion';
type Entry = { object: Container; motion: T11GameMotion; key: string };
export function createWorldT11(materials: MaterialPalette) {
  const entries = new Map<string, Entry>();
  return {
    place(
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      pose: VehiclePose,
      s?: GameState,
    ) {
      const driven = !!s?.consists.some((c) => c.cab?.locomotiveId === v.id),
        gpu = gpuActive(),
        angle = gpu ? 0 : g10Direction(pose.angle),
        object = pool.take(
          v.id,
          `t11:${v.model}:${driven}:${angle}:${plateKey(v.number)}`,
          () => make(entries, materials, v, driven, angle),
        );
      seatLoco(object, pose, v.number);
      if (gpu)
        turnObject(object, pose.angle, {
          label: 't11-selection',
          draw: (a) => selection(a, v.length),
        });
      object.getChildByLabel('t11-selection')!.visible = selected;
    },
    update: (s: GameState) => animate(entries, s),
  };
}
function animate(entries: Map<string, Entry>, s: GameState) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = s.vehicles[id];
    if (e.object.destroyed || !v) {
      entries.delete(id);
      continue;
    }
    if (updateWorkshop(e.object, s, v.id)) changed = true;
    changed = advance(e, v, s) || changed;
  }

  return changed;
}
function advance(e: Entry, v: Vehicle, s: GameState) {
  const m = t11GameMotion(e.motion, v, s, cityLayouts[cityKey(v.model)].radius);
  const settled =
    (s.paused || !m.speed) &&
    m.sand === e.motion.sand &&
    m.water === e.motion.water &&
    m.coal === e.motion.coal;
  e.motion = m;
  publishGearPhase(v.id, m.phase);
  const joint = v.model === cityLayouts.t15.model ? hagansJoint(s, v) : 0;
  const key = [
    joint,
    Math.round((m.phase * 180) / Math.PI),
    m.coal,
    m.water,
    m.sand,
  ].join(':');
  const changed = key !== e.key;
  e.key = key;
  updateT11Animation(
    e.object,
    { joint, rotation: m.phase, coal: m.coal, water: m.water, sand: m.sand },
    settled,
  );
  return changed;
}
function hagansJoint(s: GameState, v: Vehicle) {
  const [a, b, c, , e] = cityLayouts.t15.axles;
  const rear = (a + b) / 2,
    front = (c + e) / 2;
  const pose = bogieTrackPose(s, v, (front - rear) / 2, (front + rear) / 2);
  const delta = pose.rear.angle - pose.angle;
  return (
    Math.round(Math.atan2(Math.sin(delta), Math.cos(delta)) * 10000) / 10000
  );
}
function selection(angle: number, length: number) {
  const b = t11VehicleBounds(angle, length),
    marker = new Graphics()
      .roundRect(
        b.left - 0.1,
        b.top - 0.1,
        b.right - b.left + 0.2,
        b.bottom - b.top + 0.2,
        0.15,
      )
      .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
  marker.label = 't11-selection';
  return marker;
}
function make(
  entries: Map<string, Entry>,
  materials: MaterialPalette,
  v: Vehicle,
  driven: boolean,
  angle: number,
) {
  const object = withDetail(driven ? undefined : 'vehicle', () =>
      createT11(materials, angle, false, false, v.number, cityKey(v.model)),
    ),
    motion = entries.get(v.id)?.motion ?? initialT11Motion(v);
  object.addChild(selection(angle, v.length));
  entries.set(v.id, { object, motion, key: '' });
  return object;
}
