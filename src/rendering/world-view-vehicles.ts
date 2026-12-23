import { setVehicleHeight } from './vehicle-height';
import { renderPartPoses } from './vehicle-grade';
import { heightOffset } from './modular/assembly';
import { RAIL_LEVEL } from './track-style';
import type { WorldVehicleScene } from './world-view-wagons';
import type { Container } from './scene';
import type { GameState, Vehicle } from '../shared/types';
import type { DisplayPool } from './display-pool';
import { isModeledVehicle } from './vehicle-layout';
import type { VehiclePose } from './vehicle-layout';
import { drawFallbackVehicle } from './world-view-vehicle-fallback';
import type { FrameDraw } from './world-view-overlays';
import { renderVehiclePoses as vehiclePoses } from './render-vehicle-poses';

type Pose = ReturnType<typeof vehiclePoses>[number];
type VehicleLayer = {
  pool: DisplayPool<Container>;
  g10: WorldVehicleScene;
};

export function drawVehicles(
  frame: FrameDraw,
  layer: VehicleLayer,
  poses = vehiclePoses(frame.s),
) {
  const { s, props } = frame;
  let modelCount = 0,
    selectionFrameCount = 0;
  for (const pose of poses) {
    if (pose.offstage) continue;
    const v = s.vehicles[pose.id],
      selected =
        props.showSelectionFrames &&
        props.selection?.kind === 'vehicle' &&
        props.selection.id === v.id;
    if (selected) selectionFrameCount++;
    modelCount += Number(placeModel(layer, v, selected, pose, s));
  }
  if (s.network.levels?.length || poses.some((p) => p.pitch || p.trackHeight)) {
    for (const pose of poses)
      if (!pose.offstage) liftVehicle(layer.pool, s, pose);
  } else liftSelections(layer.pool.layer);
  return { poses, modelCount, selectionFrameCount };
}

function liftVehicle(pool: DisplayPool<Container>, s: GameState, pose: Pose) {
  const body = pool.item(pose.id);
  if (body) return setVehicleHeight(body, pose.trackHeight, pose.pitch);
  for (const part of renderPartPoses(s, pose.id)) {
    const item = pool.item(`${pose.id}/${part.partId}`);
    if (!item) continue;
    setVehicleHeight(item, part.trackHeight, part.pitch);
  }
}

function appearanceKey(v: Vehicle, selected: boolean) {
  return [
    v.model,
    v.kind,
    v.length,
    v.load,
    v.capacity,
    v.cargo,
    v.weathering,
    v.brakeCab,
    v.facing,
    selected,
  ].join('|');
}

function placeVehicle(
  { pool }: VehicleLayer,
  v: Vehicle,
  selected: boolean,
  pose: VehiclePose,
) {
  const car = pool.take(v.id, appearanceKey(v, selected), () =>
    drawFallbackVehicle(v, selected, pose),
  );
  car.position.set(pose.x, pose.y);
  car.rotation = pose.angle;
  return false;
}

function placeModel(
  layer: VehicleLayer,
  v: Vehicle,
  selected: boolean,
  pose: Pose,
  s: GameState,
) {
  if (isModeledVehicle(v)) layer.g10.place(layer.pool, v, selected, pose, s);
  else return placeVehicle(layer, v, selected, pose);
  return true;
}

function liftSelections(root: Container) {
  const up = heightOffset(RAIL_LEVEL);
  for (const vehicle of root.children)
    for (const child of vehicle.children)
      if (child.label?.endsWith('selection')) child.position.set(up.x, up.y);
}
