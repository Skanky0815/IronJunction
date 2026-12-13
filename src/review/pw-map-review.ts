import { orientPwMotion, updatePwMotion } from '../rendering/pw-motion';
import type { MaterialPalette } from '../rendering/coal-materials';
import { createPw3 } from '../rendering/pw3-drawing';
import { createG10 } from '../rendering/g10-drawing';
import { gpuLift } from '../rendering/gpu/gpu-routing';
import { RAIL_LEVEL } from '../rendering/track-style';
import { Container } from '../rendering/scene';
import { sample } from '../simulation/geometry';
import { createPw } from '../rendering/pw-drawing';
import { turnObject } from '../rendering/gpu/gpu-turn';
import type { WorldContext } from '../rendering/world-view-types';

export function mountPwMapReview(ctx: WorldContext) {
  if (!ctx.app.canvas.isConnected) return;
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const layer = new Container({ label: 'pw-visual-review' });
  ctx.layers.world.addChild(layer);
  for (const [distance, build, yaw, door] of reviewCars(materials)) {
    const p = sample(ctx.network.edges.g4.geometry, distance);
    const car = gpuLift(RAIL_LEVEL, build);
    turnObject(car, p.angle + yaw);
    if (door !== undefined) {
      orientPwMotion(car, p.angle + yaw);
      updatePwMotion(car, { door, loaded: true });
    }
    car.position.set(p.x, p.y);
    layer.addChild(car);
  }
  ctx.element.dataset.pwReview = 'visual-only';
  ctx.app.render();
}

function reviewCars(
  materials: MaterialPalette,
): [number, () => Container, number, number?][] {
  return [
    [165, () => createPw(materials, 0, false, 0, true), 0, 0],
    [180, () => createPw(materials, 0, false, 1, true), Math.PI, 1],
    [198, () => createPw3(materials), 0],
    [216, () => createG10('closed', materials), 0],
  ];
}
