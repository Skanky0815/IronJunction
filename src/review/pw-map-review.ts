import { gpuLift } from '../rendering/gpu/gpu-routing';
import { RAIL_LEVEL } from '../rendering/track-style';
import { Container } from 'pixi.js';
import { sample } from '../simulation/geometry';
import { createPw } from '../rendering/pw-drawing';
import { turnObject } from '../rendering/gpu/gpu-turn';
import type { WorldContext } from '../rendering/world-view-types';

export function mountPwMapReview(ctx: WorldContext) {
  if (!ctx.app.canvas.isConnected) return;
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const layer = new Container({ label: 'pw-visual-review' });
  ctx.layers.world.addChild(layer);
  for (const [index, distance] of [165, 180].entries()) {
    const p = sample(ctx.network.edges.g4.geometry, distance);
    const car = gpuLift(RAIL_LEVEL, () =>
      createPw(materials, 0, false, index, true),
    );
    turnObject(car, p.angle + index * Math.PI);
    car.position.set(p.x, p.y);
    layer.addChild(car);
  }
  ctx.element.dataset.pwReview = 'visual-only';
  ctx.app.render();
}
