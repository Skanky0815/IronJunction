import { workshopTiming } from './workshop-animation';
import { publishGearPhase } from './gear-phase';
import { placedPtl, ptlSigns } from './ptl-model';
import { radius } from './ptl-gear';
import type { GameState, Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import type { VehiclePose } from './vehicle-layout';
import { Container, Graphics } from './scene';
import { ModelLayer } from './model-layer';
import { seatLoco } from './loco-plate-lettering';
import {
  initialT11Motion,
  t11GameMotion,
  type T11GameMotion,
} from './t11-game-motion';
import { point, transform } from './modular/assembly';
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
  key?: string;
  sand: number;
  angle: number;
};
function selection(angle: number) {
  const x = 3.602,
    y = 1.55;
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
  g.label = 'ptl-selection';
  return g;
}
function draw(e: Entry, v: Vehicle, s: GameState, materials: MaterialPalette) {
  const dt = s.paused ? 0 : Math.max(0, s.time - (e.motion.time ?? s.time));
  const m = (e.motion = t11GameMotion(e.motion, v, s, radius));
  const sand =
    s.consists.find((c) => c.vehicleIds.includes(v.id))?.service?.kind ===
    'sand';
  e.sand = m.speed
    ? 0
    : Math.min(1, Math.max(0, e.sand + (sand ? dt : -dt) / 2.5));
  const timing = workshopTiming(s, v.id);
  const service = {
    water: m.water,
    coal: m.coal,
    sand: e.sand,
    door: 0,
    cleaning: timing?.elapsed ?? 0,
    remaining: timing?.remaining,
  };
  const key = JSON.stringify([m.phase, service]);
  if (e.key === key) return false;
  e.key = key;
  publishGearPhase(v.id, m.phase);
  const parts = placedPtl(e.angle, m.phase, 'model', service);
  if (!gpuActive() || !poseAssembly(e.layer, parts, materials))
    paintCoachLayer(e.layer, parts, materials, false);
  return true;
}
function build(entries: Map<string, Entry>, v: Vehicle, angle: number) {
  const object = new Container({ label: 'vehicle:ptl' }),
    layer = new ModelLayer();
  object.addChild(layer, selection(angle));
  ptlSigns(object, angle, false, v.number);
  entries.set(v.id, {
    object,
    layer,
    angle,
    sand: entries.get(v.id)?.sand ?? 0,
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
export function createWorldPtl(materials: MaterialPalette) {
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
      const key = 'ptl:' + angle + ':' + v.number;
      const obj = pool.take(v.id, key, () => build(entries, v, angle));
      const entry = entries.get(v.id)!;
      if (s) draw(entry, v, s, palette);
      seatLoco(obj, pose, v.number);
      if (gpuActive())
        turnObject(obj, pose.angle, {
          label: 'ptl-selection',
          draw: selection,
        });
      obj.getChildByLabel('ptl-selection')!.visible = selected;
    },
    update: (s: GameState) => updateEntries(entries, s, palette),
  };
}
