import { isPwPostVehicle } from './pwpost-vehicle';
import { isCcVehicle } from './cc-vehicle';
import { isPwVehicle } from './pw-vehicle';
import { isSmlVehicle } from './sml-vehicle';
import { isG81Vehicle } from './g81-vehicle';
import { drawG81Lamps } from './g81-game-lamps';
import { heightOffset } from './modular/assembly';
import { RAIL_LEVEL } from './track-style';
import { isT11Vehicle } from './t11-vehicle';
import { drawT11Lamps } from './t11-game-lamps';
import { isT3Vehicle } from './t3-vehicle';
import { drawT3Lamps } from './t3-game-lamps';
import { isPw3Vehicle } from './pw3-vehicle';
import { isCompartmentCoach } from './compartment-coach-vehicle';
import { isOmkVehicle } from './omk-vehicle-layout';
import { isG10Vehicle } from './g10-vehicle-layout';
import type { WorldVehicleScene } from './world-view-wagons';
import type { Container, Graphics } from 'pixi.js';
import type { GameState, Point, Vehicle } from '../shared/types';
import type { DisplayPool } from './display-pool';
import { drawVehicleArtwork } from './vehicle-art';
import type { VehicleArtwork } from './vehicle-art';
import {
  artPlacement,
  uprightArtworkTransform,
  vehicleArtKey,
  vehicleCouplingLinks,
  VEHICLE_ART_LAYOUTS,
} from './vehicle-art-layout';
import type { ArtworkPose } from './vehicle-art-layout';
import { drawFallbackVehicle } from './world-view-vehicle-fallback';
import type { FrameDraw } from './world-view-overlays';
import { renderVehiclePoses as vehiclePoses } from './render-vehicle-poses';

type Pose = ReturnType<typeof vehiclePoses>[number];
type VehicleLayer = {
  pool: DisplayPool<Container>;
  artwork: VehicleArtwork | null;
  g10: WorldVehicleScene;
};

export function drawVehicles(
  frame: FrameDraw,
  layer: VehicleLayer,
  poses = vehiclePoses(frame.s),
) {
  const { g, s, props } = frame;
  drawCouplingLinks(g, s, poses);
  let artworkCount = 0,
    selectionFrameCount = 0;
  for (const pose of poses) {
    if (pose.offstage) continue;
    const v = s.vehicles[pose.id],
      selected =
        props.showSelectionFrames &&
        props.selection?.kind === 'vehicle' &&
        props.selection.id === v.id;
    if (selected) selectionFrameCount++;
    artworkCount += Number(placeModel(layer, v, selected, pose, s));
  }
  liftSelections(layer.pool.layer);
  return { poses, artworkCount, selectionFrameCount };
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
  { pool, artwork }: VehicleLayer,
  v: Vehicle,
  selected: boolean,
  pose: ArtworkPose,
) {
  const art = !!artwork && !!vehicleArtKey(v);
  const key = `${art}|${appearanceKey(v, selected)}`;
  const car = pool.take(
    v.id,
    key,
    () =>
      drawVehicleArtwork(v, selected, artwork) ??
      drawFallbackVehicle(v, selected, pose),
  );
  car.position.set(pose.x, pose.y);
  if (!art) {
    car.rotation = pose.angle;
    return false;
  }
  const transform = uprightArtworkTransform(pose.angle);
  car.rotation = transform.rotation;
  car.scale.x = transform.scaleX;
  return true;
}

export function drawLamps(
  lamps: Graphics,
  s: GameState,
  poses: Pose[],
  artwork: VehicleArtwork | null,
) {
  for (const pose of poses) {
    const vehicle = s.vehicles[pose.id];
    if (pose.offstage || vehicle.kind !== 'locomotive') continue;
    const consist = s.consists.find((c) => c.id === pose.consistId);
    if (!consist) continue;
    if (drawModularLamps(lamps, vehicle, consist.movementMode, pose, s))
      continue;
    const key = vehicleArtKey(vehicle);
    const offset =
      artwork && key
        ? artPlacement(VEHICLE_ART_LAYOUTS[key], vehicle.length).visualOffsetY
        : 0;
    for (const point of lampPoints(vehicle, consist.movementMode)) {
      const p = lampPosition(pose, point, offset);
      lamps.circle(p.x, p.y, 0.28).fill({ color: 0xffd484, alpha: 0.22 });
      lamps.circle(p.x, p.y, 0.12).fill(0xffedb5);
    }
  }
}

function lampPoints(vehicle: Vehicle, mode: string): Point[] {
  const front = vehicle.length / 2 - 0.18;
  const rear = -front;
  const leading = vehicle.facing === 1 ? front : rear;
  return mode === 'train'
    ? [
        { x: leading, y: -0.8 },
        { x: leading, y: 0.8 },
      ]
    : [
        { x: rear, y: 0.8 * vehicle.facing },
        { x: front, y: 0.8 * vehicle.facing },
      ];
}

function lampPosition(pose: Pose, point: Point, offset: number): Point {
  const rotation = uprightArtworkTransform(pose.angle).rotation;
  return {
    x:
      pose.x -
      Math.sin(rotation) * offset +
      Math.cos(pose.angle) * point.x -
      Math.sin(pose.angle) * point.y,
    y:
      pose.y +
      Math.cos(rotation) * offset +
      Math.sin(pose.angle) * point.x +
      Math.cos(pose.angle) * point.y,
  };
}

function placeModel(
  layer: VehicleLayer,
  v: Vehicle,
  selected: boolean,
  pose: Pose,
  s: GameState,
) {
  if (
    isCcVehicle(v) ||
    isG81Vehicle(v) ||
    isT11Vehicle(v) ||
    isT3Vehicle(v) ||
    isPwVehicle(v) ||
    isPwPostVehicle(v) ||
    isSmlVehicle(v) ||
    isG10Vehicle(v) ||
    isOmkVehicle(v) ||
    isCompartmentCoach(v) ||
    isPw3Vehicle(v)
  )
    layer.g10.place(layer.pool, v, selected, pose, s);
  else return placeVehicle(layer, v, selected, pose);
  return true;
}

function drawModularLamps(
  g: Graphics,
  v: Vehicle,
  mode: string,
  pose: Pose,
  s: GameState,
) {
  if (isG81Vehicle(v)) {
    drawG81Lamps(g, v, mode, s);
    return true;
  }
  if (!isT11Vehicle(v) && !isT3Vehicle(v)) return false;
  (isT11Vehicle(v) ? drawT11Lamps : drawT3Lamps)(g, v, mode, pose);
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
