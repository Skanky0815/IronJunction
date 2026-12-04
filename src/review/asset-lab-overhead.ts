import { vehicleArtKey } from '../rendering/vehicle-art-layout';
import { wagonCargoPoint } from '../rendering/wagon-cargo-point';
import {
  createOverheadSiloLayers,
  createOverheadMotion,
  createQuarryStream,
} from '../rendering/quarry-overhead-drawing';
import { quarryLoadingFrame } from '../rendering/quarry-overhead-state';
import type { Vehicle } from '../shared/types';
import type { LabView } from './asset-lab-drawing';
import type { LabAsset, LabState } from './asset-lab-state';
import { labVehicle, isRailVehicle } from './asset-lab-catalogue';
import { objectPreview } from './asset-lab-preview-model';
import {
  restoreNature,
  retainNature,
  raiseNatureForeground,
} from './asset-lab-nature-cache';
export const isOverheadSilo = (kind: string) =>
  ['quarry:overhead', 'quarry:overheadPlant'].includes(kind);
export function overheadTarget(a: LabAsset, state: LabState) {
  return state.assets.find(
    (v) =>
      isRailVehicle(v.kind) &&
      vehicleArtKey(labVehicle(v.kind)) === 'open' &&
      Math.hypot(v.x - a.x, v.y - a.y) < 0.6 &&
      Math.abs(Math.sin(v.angle - a.angle)) < 0.08,
  );
}
export function overheadFrame(a: LabAsset, state: LabState) {
  const preview = objectPreview(state, a);
  return quarryLoadingFrame(
    preview.elapsed,
    preview.value,
    !!overheadTarget(a, state),
  );
}
export function overheadPreviewStatus(a: LabAsset, state: LabState) {
  const f = overheadFrame(a, state);
  return `${f.phase} · Durchfahrt 6,5 m · Wagen ${Math.round(f.delivered * 100)} % · reiner Darstellungstest`;
}
export function overheadVehicle(
  vehicle: Vehicle,
  a: LabAsset,
  state: LabState,
) {
  const rig = state.assets.find(
    (r) => isOverheadSilo(r.kind) && overheadTarget(r, state)?.id === a.id,
  );
  return rig
    ? {
        ...vehicle,
        cargo: 'Schotter',
        load: vehicle.capacity * overheadFrame(rig, state).delivered,
      }
    : vehicle;
}
export function drawLabOverhead(view: LabView, a: LabAsset, state: LabState) {
  const materials = { ...view.coalMaterials, ...view.platformMaterials };
  if (!restoreNature(view, a)) {
    const { rear, front, foreground } = createOverheadSiloLayers(
      materials,
      a.angle,
      a.kind === 'quarry:overheadPlant',
    );
    for (const layer of [rear, front, foreground]) layer.position.set(a.x, a.y);
    view.below.addChild(rear);
    view.above.addChild(front, foreground);
    view.hits.set(a.id, front);
    retainNature(view, a, rear, front, foreground);
  }
  const frame = overheadFrame(a, state),
    motion = createOverheadMotion(frame, materials, a.angle);
  motion.position.set(a.x, a.y);
  view.above.addChild(motion);
  const target = overheadTarget(a, state);
  if (target) {
    const stream = createQuarryStream(frame, a.angle, cargoImpact(a, target));
    stream.position.set(a.x, a.y);
    view.above.addChildAt(stream, 0);
  }
  raiseNatureForeground(view, a.id);
  document.documentElement.dataset.quarryLoadingPhase = frame.phase;
}
function cargoImpact(rig: LabAsset, target: LabAsset) {
  return wagonCargoPoint(labVehicle(target.kind), {
    x: target.x - rig.x,
    y: target.y - rig.y,
    angle: target.angle,
  });
}
