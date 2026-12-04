import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
import { serviceHatches } from './service-hatches';
import { Container, Graphics, Rectangle, Sprite, Texture } from 'pixi.js';
import type { Vehicle, Point } from '../shared/types';
import { vehicleParts, G81_TENDER_FRACTION } from '../shared/vehicle-parts';
import type { VehiclePartId } from '../shared/vehicle-parts';
import { VEHICLE_ART_LAYOUTS, artPlacement } from './vehicle-art-layout';
import type { VehicleArtwork } from './vehicle-art';
import { weatheringTint } from './vehicle-weathering';
export function drawVehiclePartArtwork(
  v: Vehicle,
  partId: VehiclePartId,
  art: VehicleArtwork,
  selected: boolean,
) {
  const layout = VEHICLE_ART_LAYOUTS.g8,
    scale = v.length / (layout.frontBufferX - layout.rearBufferX);
  const cut =
    layout.rearBufferX +
    (layout.frontBufferX - layout.rearBufferX) * G81_TENDER_FRACTION;
  const frame = layout.frame,
    part = vehicleParts(v.model, v.length).find((p) => p.id === partId)!;
  const x = partId === 'tender' ? frame.x : cut,
    right = partId === 'tender' ? cut : frame.x + frame.width;
  const sprite = partSprite(art, x, right, frame);
  const car = new Container();
  const pixelCenter =
    (layout.rearBufferX + layout.frontBufferX) / 2 + part.center / scale;
  sprite.anchor.set(
    (pixelCenter - x) / (right - x),
    (layout.centerY - frame.y) / frame.height,
  );
  sprite.scale.set(scale);
  sprite.position.y = artPlacement(layout, v.length).visualOffsetY;
  sprite.tint = weatheringTint(v.weathering);
  car.addChild(sprite);
  if (selected) car.addChild(partSelection(part.length));
  return car;
}
function partSelection(length: number) {
  return new Graphics()
    .roundRect(-length / 2 - 0.25, -2, length + 0.5, 4, 0.2)
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.2 });
}

const partTextures = new WeakMap<Texture, Map<string, Texture>>();
function partSprite(
  art: VehicleArtwork,
  x: number,
  right: number,
  frame: { y: number; height: number },
) {
  let textures = partTextures.get(art.g8);
  if (!textures) {
    textures = new Map();
    partTextures.set(art.g8, textures);
  }
  const key = `${x}/${right}`;
  let texture = textures.get(key);
  if (!texture) {
    texture = new Texture({
      source: art.g8.source,
      frame: new Rectangle(x, frame.y, right - x, frame.height),
    });
    textures.set(key, texture);
  }
  return new Sprite(texture);
}

export function containsPartArtwork(
  v: Vehicle,
  partId: VehiclePartId,
  pose: Point & { angle: number },
  point: Point,
  padding: number,
) {
  const part = vehicleParts(v.model, v.length).find((p) => p.id === partId)!;
  const dx = point.x - pose.x,
    dy = point.y - pose.y;
  const x = dx * Math.cos(pose.angle) + dy * Math.sin(pose.angle);
  const y = -dx * Math.sin(pose.angle) + dy * Math.cos(pose.angle);
  return (
    Math.abs(x) < part.length / 2 + padding &&
    y > -2.2 - padding &&
    y < 1.2 + padding
  );
}

export function drawRigidG81(v: Vehicle, art: VehicleArtwork) {
  const car = new Container();
  for (const part of vehicleParts(v.model, v.length)) {
    const drawing = drawVehiclePartArtwork(v, part.id, art, false);
    drawing.position.x = part.center;
    drawing.addChild(serviceHatches(v, part.id));
    car.addChild(drawing);
  }
  return car;
}
