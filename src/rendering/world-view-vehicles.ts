import { isP8Vehicle } from './p8-vehicle';
import { drawP8Lamps } from './p8-game-lamps';
import { isG81Vehicle } from './g81-vehicle';
import { drawG81Lamps } from './g81-game-lamps';
import { isTailLocomotive, locoLampSpots, paintLamp } from './loco-lamps';
import type { LampSpot } from './loco-lamps';
import {
  heightOffset,
  setViewAngle,
  viewAngle,
  viewElevation,
} from './modular/assembly';
import { RAIL_LEVEL } from './track-style';
import { isT11Vehicle } from './t11-vehicle';
import { drawT11Lamps } from './t11-game-lamps';
import { isT3Vehicle } from './t3-vehicle';
import { drawT3Lamps } from './t3-game-lamps';
import type { WorldVehicleScene } from './world-view-wagons';
import type { Container, Graphics } from 'pixi.js';
import type { GameState, Point, Vehicle } from '../shared/types';
import type { DisplayPool } from './display-pool';
import { vehicleCouplingLinks, isModeledVehicle } from './vehicle-layout';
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
  const { g, s, props } = frame;
  drawCouplingLinks(g, s, poses);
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
  liftSelections(layer.pool.layer);
  return { poses, modelCount, selectionFrameCount };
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

let lastLamps: { lamps: Graphics; s: GameState; poses: Pose[] } | null = null;

export function paintLampLayer(lamps: Graphics, s: GameState, poses: Pose[]) {
  lastLamps = { lamps, s, poses };
  lamps.clear();
  lamps.position.copyFrom(heightOffset(RAIL_LEVEL));
  drawLamps(lamps, s, poses);
}

export function redrawLamps(view: { rotation: number; elevation: number }) {
  if (!lastLamps || lastLamps.lamps.destroyed) return;
  const [rotation, elevation] = [viewAngle(), viewElevation()];
  setViewAngle(view.rotation, view.elevation);
  paintLampLayer(lastLamps.lamps, lastLamps.s, lastLamps.poses);
  setViewAngle(rotation, elevation);
}

export function drawLamps(lamps: Graphics, s: GameState, poses: Pose[]) {
  for (const pose of poses) {
    const vehicle = s.vehicles[pose.id];
    if (pose.offstage || vehicle.kind !== 'locomotive') continue;
    const consist = s.consists.find((c) => c.id === pose.consistId);
    if (!consist) continue;
    const tail = isTailLocomotive(consist, vehicle.id);
    if (drawModularLamps(lamps, vehicle, consist.movementMode, pose, s, tail))
      continue;
    for (const spot of locoLampSpots(
      vehicle.facing,
      consist.movementMode,
      tail,
    )) {
      const p = lampPosition(pose, lampPoint(vehicle, spot));
      paintLamp(lamps, p.x, p.y, spot.red, 1.4);
    }
  }
}

function lampPoint(vehicle: Vehicle, spot: LampSpot): Point {
  return { x: spot.end * (vehicle.length / 2 - 0.18), y: spot.side * 0.8 };
}

function lampPosition(pose: Pose, point: Point): Point {
  return {
    x: pose.x + Math.cos(pose.angle) * point.x - Math.sin(pose.angle) * point.y,
    y: pose.y + Math.sin(pose.angle) * point.x + Math.cos(pose.angle) * point.y,
  };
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

function drawModularLamps(
  g: Graphics,
  v: Vehicle,
  mode: string,
  pose: Pose,
  s: GameState,
  tail: boolean,
) {
  if (isG81Vehicle(v) || isP8Vehicle(v)) {
    (isP8Vehicle(v) ? drawP8Lamps : drawG81Lamps)(g, v, mode, s, tail);
    return true;
  }
  if (!isT11Vehicle(v) && !isT3Vehicle(v)) return false;
  (isT11Vehicle(v) ? drawT11Lamps : drawT3Lamps)(g, v, mode, pose, tail);
  return true;
}

const COUPLER_HEIGHT = 1.04;
function liftSelections(root: Container) {
  const up = heightOffset(RAIL_LEVEL);
  for (const vehicle of root.children)
    for (const child of vehicle.children)
      if (child.label?.endsWith('selection')) child.position.set(up.x, up.y);
}

function drawCouplingLinks(g: Graphics, s: GameState, poses: Pose[]) {
  const up = heightOffset(RAIL_LEVEL + COUPLER_HEIGHT);
  for (const link of vehicleCouplingLinks(s, poses)) {
    g.moveTo(link.from.x + up.x, link.from.y + up.y)
      .lineTo(link.to.x + up.x, link.to.y + up.y)
      .stroke({ color: 0x303b35, width: 0.14 });
    g.moveTo(link.from.x + up.x, link.from.y + up.y)
      .lineTo(link.to.x + up.x, link.to.y + up.y)
      .stroke({ color: 0xa4a79a, width: 0.045 });
  }
}
