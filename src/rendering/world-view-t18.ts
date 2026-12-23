import { T18 } from '../shared/t18-geometry';
import type { GameState, Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import type { VehiclePose } from './vehicle-layout';
import { Container, Graphics } from './scene';
import { ModelLayer } from './model-layer';
import { addLocoPlates, plateKey, seatLoco } from './loco-plate-lettering';
import { t18Variant } from './t18-variant';
import { closed } from './t18-service';
import { sides, type Bogies } from './t18-gear';
import {
  initialT11Motion,
  t11GameMotion,
  type T11GameMotion,
} from './t11-game-motion';
import { bogieTrackPose } from './cc-track-pose';
import { point, transform } from './modular/assembly';
import { workshopTiming } from './workshop-animation';
import { workshopMaterials } from './workshop-materials';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { poseAssembly } from './gpu/gpu-pose';
import { paintCoachLayer } from './compartment-coach-paint';

type Entry = {
  object: Container;
  layer: ModelLayer;
  motion: T11GameMotion;
  pose: VehiclePose;
  key: string;
  angle: number;
};
export function t18Bogies(s: GameState, v: Vehicle, pose: VehiclePose) {
  const result: Bogies = {};
  for (const end of sides) {
    const target = bogieTrackPose(s, v, T18.halfWheelbase, end * T18.pivot);
    const { x, y } = transform(
      point(target.x - pose.x, target.y - pose.y),
      point(),
      -pose.angle,
    );
    result[end] = { x, y, yaw: target.angle - pose.angle };
  }
  return result;
}
function selection(angle: number) {
  const x = T18.length / 2 + 0.1,
    y = 1.66;
  const corners = [
    [-x, -y],
    [x, -y],
    [x, y],
    [-x, y],
  ].flatMap(([u, v]) => {
    const q = transform(point(u, v), point(), angle);
    return [q.x, q.y];
  });
  const g = new Graphics()
    .poly(corners, true)
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
  g.label = 't18-selection';
  return g;
}
function draw(e: Entry, v: Vehicle, s: GameState, materials: MaterialPalette) {
  const m = (e.motion = t11GameMotion(e.motion, v, s, T18.radius));
  const timing = workshopTiming(s, v.id);
  const service = {
    ...closed,
    sand: m.sand,
    coal: m.coal,
    water: m.water,
    cleaning: timing
      ? (11 * timing.elapsed) / (timing.elapsed + timing.remaining)
      : 0,
  };
  const key = JSON.stringify([
    e.pose.x,
    e.pose.y,
    e.pose.angle,
    m.phase,
    service,
  ]);
  if (e.key === key) return false;
  e.key = key;
  const bogies = t18Bogies(s, v, e.pose);
  const parts = t18Variant(v.administration)
    .placed(e.angle, false, m.phase, service, bogies)
    .filter((q) => !q.id.startsWith('t18:hook:'));
  if (!gpuActive() || !poseAssembly(e.layer, parts, materials))
    paintCoachLayer(e.layer, parts, materials, false);
  return true;
}
function build(
  entries: Map<string, Entry>,
  v: Vehicle,
  angle: number,
  pose: VehiclePose,
) {
  const object = new Container({ label: 'vehicle:t18' }),
    layer = new ModelLayer();
  object.addChild(layer, selection(angle));
  addLocoPlates(object, t18Variant(v.administration).signs, v.number, {
    angle,
    side: false,
  });
  entries.set(v.id, {
    object,
    layer,
    pose,
    angle,
    key: '',
    motion: entries.get(v.id)?.motion ?? initialT11Motion(v),
  });
  return object;
}
function updateEntries(
  entries: Map<string, Entry>,
  s: GameState,
  palette: MaterialPalette,
) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = s.vehicles[id];
    if (!v || e.object.destroyed) entries.delete(id);
    else changed = draw(e, v, s, palette) || changed;
  }
  return changed;
}
export function createWorldT18(materials: MaterialPalette) {
  const palette = workshopMaterials(materials),
    entries = new Map<string, Entry>();
  return {
    place(
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      pose: VehiclePose,
      s?: GameState,
    ) {
      const angle = gpuActive() ? 0 : pose.angle;
      const key =
        't18:' + v.administration + ':' + angle + ':' + plateKey(v.number);
      const obj = pool.take(v.id, key, () => build(entries, v, angle, pose));
      const entry = entries.get(v.id)!;
      entry.pose = pose;
      if (s) draw(entry, v, s, palette);
      seatLoco(obj, pose, v.number);
      if (gpuActive())
        turnObject(obj, pose.angle, {
          label: 't18-selection',
          draw: selection,
        });
      obj.getChildByLabel('t18-selection')!.visible = selected;
    },
    update: (s: GameState) => updateEntries(entries, s, palette),
  };
}
