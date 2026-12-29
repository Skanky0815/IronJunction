import { VIB } from '../shared/vib-geometry';
import { WT5 } from '../shared/wt5-geometry';
import { placedVib, vibSigns } from './vib-model';
import { placedWt5, wt5Signs } from './wt5-model';
import { DII } from '../shared/dii-geometry';
import { placedDii, diiSigns } from './dii-model';
import { GT44 } from '../shared/gt44-geometry';
import { placedGt44, gt44Signs } from './gt44-model';
import { malletPose } from './gt44-track';
import { ptlModels } from '../shared/ptl-geometry';
import { VIC } from '../shared/vic-geometry';
import { placedVic } from './vic-model';
import { vicSigns } from './vic-signs';
import { ITV } from '../shared/itv-geometry';
import { itvTrack } from './itv-track';
import { placedItv, itvSigns } from './itv-model';
import { R33 } from '../shared/r33-geometry';
import { DXI } from '../shared/dxi-geometry';
import { placedR33, r33Signs } from './r33-model';
import { placedDxi } from './dxi-model';
import { bogieTrackPose } from './cc-track-pose';
import { workshopTiming } from './workshop-animation';
import { publishGearPhase } from './gear-phase';
import { ptlModel, altonaSigns } from './ptl-prussian';
import { ptlSigns } from './ptl-model';
import { radius } from './ptl-gear';
import type { GameState, Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import type { VehiclePose } from './vehicle-layout';
import { Container, Graphics } from './scene';
import { ModelLayer } from './model-layer';
import { plateKey, seatLoco } from './loco-plate-lettering';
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
  angle: number;
  pose: VehiclePose;
};
function selection(angle: number, length: number) {
  const x = length / 2 + 0.1,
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
function dxiRear(s: GameState, v: Vehicle, pose: VehiclePose) {
  const target = bogieTrackPose(s, v, 0.12, DXI.rear);
  const { x, y } = transform(
    point(target.x - pose.x, target.y - pose.y),
    point(),
    -pose.angle,
  );
  return { x, y, yaw: target.angle - pose.angle };
}
const radii: Record<string, number> = {
  [VIB.model]: VIB.radius,
  [WT5.model]: WT5.radius,
  [VIC.model]: VIC.radius,
  [GT44.model]: GT44.radius,
  [ITV.model]: ITV.radius,
  [DII.model]: DII.radius,
  'Bayerische R 3/3': R33.radius,
};
function serviceMotion(e: Entry, v: Vehicle, s: GameState) {
  const m = (e.motion = t11GameMotion(
    e.motion,
    v,
    s,
    radii[v.model] ?? radius,
  ));
  const timing = workshopTiming(s, v.id);
  return {
    entry: 0,
    water: m.water,
    coal: m.coal,
    sand: m.sand,
    door: 0,
    cleaning: timing?.elapsed ?? 0,
    remaining: timing?.remaining,
  };
}
const local = (model: string) =>
  model === DII.model
    ? placedDii
    : model === 'Bayerische R 3/3'
      ? placedR33
      : ptlModel(model);
function draw(e: Entry, v: Vehicle, s: GameState, materials: MaterialPalette) {
  const service = serviceMotion(e, v, s),
    m = e.motion;
  const rear =
    v.model === 'Bayerische D XI' ? dxiRear(s, v, e.pose) : undefined;
  const bend = v.model === ITV.model ? itvTrack(s, v) : undefined;
  const joint = v.model === GT44.model ? malletPose(s, v).joint : undefined;
  const key = JSON.stringify([m.phase, service, rear, bend, joint]);
  if (e.key === key) return false;
  e.key = key;
  publishGearPhase(v.id, m.phase);
  const parts =
    joint !== undefined
      ? placedGt44(e.angle, m.phase, 'model', joint, service)
      : v.model === VIB.model
        ? placedVib(e.angle, false, m.phase, service)
        : v.model === WT5.model
          ? placedWt5(e.angle, false, m.phase, service)
          : v.model === VIC.model
            ? placedVic(e.angle, false, m.phase, service)
            : bend
              ? placedItv(e.angle, m.phase, 'model', bend, service)
              : rear
                ? placedDxi(e.angle, m.phase, 'model', service, rear)
                : local(v.model)(e.angle, m.phase, 'model', service);
  if (!gpuActive() || !poseAssembly(e.layer, parts, materials))
    paintCoachLayer(e.layer, parts, materials, false);
  return true;
}
function engineLabel(v: Vehicle) {
  if (v.model === GT44.model) return 'vehicle:gt44';
  if (v.model === VIB.model) return 'vehicle:vib';
  if (v.model === WT5.model) return 'vehicle:wt5';
  if (v.model === VIC.model) return 'vehicle:vic';
  if (v.model === ITV.model) return 'vehicle:itv';
  if (v.model === DII.model) return 'vehicle:dii';
  if (v.model === 'Bayerische R 3/3') return 'vehicle:r33';
  return v.model === 'Bayerische D XI' ? 'vehicle:dxi' : 'vehicle:ptl';
}
function addSigns(object: Container, angle: number, v: Vehicle) {
  if (v.model === GT44.model) gt44Signs(object, angle, false, v.number);
  else if (v.model === VIB.model) vibSigns(object, angle, false, v.number);
  else if (v.model === WT5.model) wt5Signs(object, angle, false, v.number);
  else if (v.model === VIC.model) vicSigns(object, angle, false, v.number);
  else if (v.model === ITV.model) itvSigns(object, angle, false, v.number);
  else if (v.model === DII.model) diiSigns(object, angle, false, v.number);
  else if (v.model === 'Bayerische R 3/3')
    r33Signs(object, angle, false, v.number);
  else if (v.model === ptlModels.preussen)
    altonaSigns(object, angle, false, v.number);
  else ptlSigns(object, angle, false, v.number, v.model === 'Bayerische D XI');
}
function build(
  entries: Map<string, Entry>,
  v: Vehicle,
  angle: number,
  pose: VehiclePose,
) {
  const object = new Container({
      label: engineLabel(v),
    }),
    layer = new ModelLayer();
  object.addChild(layer, selection(angle, v.length));
  addSigns(object, angle, v);
  entries.set(v.id, {
    object,
    layer,
    angle,
    pose,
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
    else if (s.consists.some((c) => c.vehicleIds.includes(id)))
      changed = draw(e, v, s, palette) || changed;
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
      const key = v.model + ':' + angle + ':' + plateKey(v.number);
      const obj = pool.take(v.id, key, () => build(entries, v, angle, pose));
      const entry = entries.get(v.id)!;
      entry.pose = pose;
      if (s) draw(entry, v, s, palette);
      seatLoco(obj, pose, v.number);
      if (gpuActive())
        turnObject(obj, pose.angle, {
          label: 'ptl-selection',
          draw: (a) => selection(a, v.length),
        });
      obj.getChildByLabel('ptl-selection')!.visible = selected;
    },
    update: (s: GameState) => updateEntries(entries, s, palette),
  };
}
