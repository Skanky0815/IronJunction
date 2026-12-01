import { Container, Graphics } from 'pixi.js';
import type { GameState, Point, Vehicle } from '../shared/types';
import { drawVehicleArtwork } from './vehicle-art';
import type { VehicleArtwork } from './vehicle-art';
import {
  artPlacement,
  coupledArtworkPoses,
  uprightArtworkTransform,
  vehicleArtKey,
  vehicleCouplingLinks,
  VEHICLE_ART_LAYOUTS,
} from './vehicle-art-layout';
import type { ArtworkPose } from './vehicle-art-layout';
import { drawFallbackVehicle } from './world-view-vehicle-fallback';
import type { FrameDraw } from './world-view-overlays';

type Pose = ReturnType<typeof coupledArtworkPoses>[number];
type VehicleLayer = {
  dynamic: Container;
  artwork: VehicleArtwork | null;
};

export function drawVehicles(frame: FrameDraw, layer: VehicleLayer) {
  const { g, s, props } = frame;
  const poses = coupledArtworkPoses(s, !!layer.artwork);
  for (const link of vehicleCouplingLinks(s, poses)) {
    g.moveTo(link.from.x, link.from.y)
      .lineTo(link.to.x, link.to.y)
      .stroke({ color: 0x303b35, width: 0.14 });
    g.moveTo(link.from.x, link.from.y)
      .lineTo(link.to.x, link.to.y)
      .stroke({ color: 0xa4a79a, width: 0.045 });
  }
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
    if (addVehicleArtwork(layer, v, selected, pose)) artworkCount++;
    else layer.dynamic.addChild(drawFallbackVehicle(v, selected, pose));
  }
  return { poses, artworkCount, selectionFrameCount };
}

function addVehicleArtwork(
  { dynamic, artwork }: VehicleLayer,
  v: Vehicle,
  selected: boolean,
  pose: ArtworkPose,
) {
  const car = drawVehicleArtwork(v, selected, artwork, pose);
  if (!car) return false;
  car.position.set(pose.x, pose.y);
  const transform = uprightArtworkTransform(pose.angle);
  car.rotation = transform.rotation;
  car.scale.x = transform.scaleX;
  dynamic.addChild(car);
  return true;
}

export function drawLamps(
  s: GameState,
  poses: Pose[],
  artwork: VehicleArtwork | null,
) {
  const lamps = new Graphics();
  for (const pose of poses) {
    const vehicle = s.vehicles[pose.id];
    if (pose.offstage || vehicle.kind !== 'locomotive') continue;
    const consist = s.consists.find((c) => c.id === pose.consistId);
    if (!consist) continue;
    const key = vehicleArtKey(vehicle);
    const offset =
      artwork && key
        ? artPlacement(VEHICLE_ART_LAYOUTS[key], vehicle.length).visualOffsetY
        : 0;
    for (const point of lampPoints(vehicle, pose, consist.movementMode)) {
      const p = lampPosition(pose, point, offset);
      lamps.circle(p.x, p.y, 0.28).fill({ color: 0xffd484, alpha: 0.22 });
      lamps.circle(p.x, p.y, 0.12).fill(0xffedb5);
    }
  }
  return lamps;
}

function lampPoints(vehicle: Vehicle, pose: Pose, mode: string): Point[] {
  const end = vehicle.length / 2 - 0.18;
  const front = end + (pose.frontExtension ?? 0);
  const rear = -end - (pose.rearExtension ?? 0);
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
