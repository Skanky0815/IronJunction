import { createVegetationModel } from '../rendering/vegetation-model';
import { nearest, sample } from '../simulation/geometry';
import { turnObject } from '../rendering/gpu/gpu-turn';
import { Container, Graphics } from 'pixi.js';
import type { WorldContext } from '../rendering/world-view-types';
import type { Camera } from '../rendering/world-view-camera';
import { turnView, commitRotation } from '../rendering/world-view-rotation';
import { gpuScope, gpuLift } from '../rendering/gpu/gpu-routing';
import { createGpuModel } from '../rendering/gpu/gpu-model';
import { assemblyFaces } from '../rendering/modular/mesh';
import { placedWorkerHouseParts } from '../rendering/worker-house-model';
import { createSemaphorePreview } from '../rendering/semaphore-drawing';
import { craneParts, paintCraneParts } from '../rendering/water-crane-drawing';
import { createG10 } from '../rendering/g10-drawing';
import { RAIL_LEVEL } from '../rendering/track-style';
import { attachPromotionExport } from './promotion-export';

import { promotionMode } from './promotion-mode';
export function mountPromotion(ctx: WorldContext, camera: Camera) {
  if (!promotionMode()) return;
  turnView(ctx, camera, -Math.PI / 14, { x: 600, y: 337 }, (Math.PI * 7) / 36);
  camera.focus({ x: 600, y: 337 }, 10);
  commitRotation(ctx, camera);
  gpuScope(() => promotionObjects(ctx));
  attachPromotionExport(ctx);
}
function promotionObjects(ctx: WorldContext) {
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  for (const [x, y] of [
    [594, 311],
    [622, 309],
  ]) {
    const model = createGpuModel(materials);
    model.setFaces(assemblyFaces(placedWorkerHouseParts('house')));
    model.place(x, y, 0);
    model.root.position.set(x, y);
    ctx.layers.scenery.addChild(model.root);
  }
  promotionInfrastructure(ctx);
  promotionWagons(ctx);
  promotionTrees(ctx);
}
function promotionWagons(ctx: WorldContext) {
  const layer = new Container();
  ctx.layers.world.addChild(layer);
  for (const x of [615, 625]) {
    const geometry = ctx.network.edges.g3.geometry;
    const p = sample(geometry, nearest(geometry, { x, y: 321 }).distance);
    const wagon = gpuLift(RAIL_LEVEL, () =>
      createG10('closed', ctx.artwork.coal),
    );
    turnObject(wagon, p.angle);
    wagon.position.set(p.x, p.y);
    layer.addChild(wagon);
  }
}

function promotionTrees(ctx: WorldContext) {
  for (const [x, y] of [
    [580, 306],
    [610, 304],
    [637, 305],
    [552, 331],
  ]) {
    const tree = createVegetationModel('oak', 0);
    tree.position.set(x, y);
    ctx.layers.scenery.addChild(tree);
  }
}

function promotionInfrastructure(ctx: WorldContext) {
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const signal = createSemaphorePreview(2, 'halt', null, 0, materials);
  signal.position.set(654, 361);
  ctx.layers.scenery.addChild(signal);
  const crane = new Graphics();
  paintCraneParts(
    crane,
    craneParts({
      phase: 'rest',
      angle: 0,
      engagement: 0,
      target: null,
      water: false,
    }),
  );
  crane.position.set(647, 354);
  ctx.layers.scenery.addChild(crane);
}
