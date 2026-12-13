import { createWorldWagons } from '../../src/rendering/world-view-wagons';
import { Container, Graphics, Sprite } from '../../src/rendering/scene';
import { DisplayPool } from '../../src/rendering/display-pool';
import type { FrameDraw } from '../../src/rendering/world-view-overlays';
import { drawVehicles } from '../../src/rendering/world-view-vehicles';
import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';

function drawnSprites(state: ReturnType<typeof createWorld>) {
  const pool = new DisplayPool<Container>();
  const frame = {
    g: new Graphics(),
    s: state,
    props: { showSelectionFrames: false, selection: null },
  } as unknown as FrameDraw;
  drawVehicles(frame, { pool, g10: createWorldWagons({}) });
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
