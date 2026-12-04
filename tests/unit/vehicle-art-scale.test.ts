import { createWorldWagons } from '../../src/rendering/world-view-wagons';
import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { DisplayPool } from '../../src/rendering/display-pool';
import type { FrameDraw } from '../../src/rendering/world-view-overlays';
import { drawVehicles } from '../../src/rendering/world-view-vehicles';
import { expect, it } from 'vitest';
import type { VehicleArtwork } from '../../src/rendering/vehicle-art';
import {
  artPlacement,
  VEHICLE_ART_LAYOUTS,
} from '../../src/rendering/vehicle-art-layout';
import { createWorld } from '../../src/simulation/world';

const artwork = Object.fromEntries(
  Object.keys(VEHICLE_ART_LAYOUTS).map((key) => [key, Texture.WHITE]),
) as unknown as VehicleArtwork;

function drawnSprites(state: ReturnType<typeof createWorld>) {
  const pool = new DisplayPool<Container>();
  const frame = {
    g: new Graphics(),
    s: state,
    props: { showSelectionFrames: false, selection: null },
  } as unknown as FrameDraw;
  drawVehicles(frame, { pool, artwork, g10: createWorldWagons({}) });
  return pool.layer.children.map((car) => {
    const sprite = car.children.find((c) => c instanceof Sprite) as Sprite;
    return { car, sprite };
  });
}

it('zeichnet gekuppelte Fahrzeuge unverzerrt im selben Maßstab wie einzeln stehende', () => {
  const state = createWorld();
  const coupled = state.consists.filter((c) => c.vehicleIds.length > 1);
  expect(coupled.length).toBeGreaterThan(0);
  const objects = drawnSprites(state);
  expect(
    objects.filter(({ car }) => car.label?.startsWith('vehicle:g10-model:')),
  ).toHaveLength(3);
  expect(
    objects.filter(({ car }) => car.label?.startsWith('vehicle:omk-model:')),
  ).toHaveLength(3);
  const drawn = objects.filter((d) => d.sprite);
  expect(drawn).toHaveLength(0);
  expect(
    objects.filter(({ car }) => car.label === 'vehicle:t3:modular-draft'),
  ).toHaveLength(1);
  for (const { car } of objects) expect(car.scale.x).toBe(car.scale.y);
  for (const { sprite } of drawn) {
    expect(Math.abs(sprite.scale.x)).toBeCloseTo(sprite.scale.y, 12);
    expect(sprite.position.x).toBe(0);
  }
});

it('bildet Bildpunkte in Längs- und Querrichtung mit gleichem Faktor ab', () => {
  for (const layout of Object.values(VEHICLE_ART_LAYOUTS)) {
    const placement = artPlacement(layout, 10);
    const origin = placement.toLocal({ x: 0, y: 0 });
    const corner = placement.toLocal({ x: 100, y: 100 });
    expect(corner.x - origin.x).toBeCloseTo(corner.y - origin.y, 12);
  }
});
