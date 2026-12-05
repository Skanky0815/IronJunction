import { heightOffset } from './modular/assembly';
import { RAIL_LEVEL } from './track-style';
import { visibleNear } from './camera-transform';
import { wagonCargoPoint } from './wagon-cargo-point';
import { vehiclePoses } from '../simulation/track';
import { Container } from 'pixi.js';
import type { GameState } from '../shared/types';
import type { CameraView, WorldContext } from './world-view-types';
import { quarryPlacement } from './quarry-placement';
import {
  createOverheadMotion,
  createQuarryStream,
} from './quarry-overhead-drawing';
import { quarryWorldFrame } from './quarry-world-frame';
import type { QuarryLoadingFrame } from './quarry-overhead-state';

export function createQuarryAnimation(ctx: WorldContext) {
  const { site, motion, stream } = createLayers(ctx);
  let key = '';
  let shapeKey = '';
  return (s: GameState, view: CameraView) => {
    const frame = quarryWorldFrame(s),
      visible = onScreen(ctx, view, site);
    const changed = motion.visible !== visible;
    motion.visible = stream.visible = visible;
    ctx.element.dataset.quarryPhase = frame.phase;
    const next = JSON.stringify([
      frame.gate,
      Math.round(frame.stock * 1000),
      frame.flow ? frame.time : 0,
    ]);
    if (!visible || key === next) return changed;
    key = next;
    const shape = JSON.stringify([frame.gate, Math.round(frame.stock * 1000)]);
    if (shape !== shapeKey) {
      shapeKey = shape;
      paintMotion(ctx, motion, frame, site.angle);
    }
    paintStream(stream, frame, site, s);
    return true;
  };
}
function onScreen(
  ctx: WorldContext,
  view: CameraView,
  site: { x: number; y: number },
) {
  return visibleNear(view, ctx.element, { x: site.x + 10, y: site.y - 10 }, 32);
}
function clear(layer: Container) {
  for (const child of layer.removeChildren()) child.destroy({ children: true });
}
function paintMotion(
  ctx: WorldContext,
  motion: Container,
  frame: QuarryLoadingFrame,
  angle: number,
) {
  clear(motion);
  motion.addChild(
    createOverheadMotion(
      frame,
      { ...ctx.artwork.coal, ...ctx.artwork.platform },
      angle,
      true,
    ),
  );
}
function paintStream(
  stream: Container,
  frame: QuarryLoadingFrame,
  site: { x: number; y: number; angle: number },
  s: GameState,
) {
  clear(stream);
  if (!frame.flow) return;
  const c = s.consists.find((c) => c.quarry?.phase === 'load');
  const o =
    c && s.orders.find((o) => o.id === c.quarry!.orderIds[c.quarry!.index]);
  const pose = o && vehiclePoses(s).find((p) => p.id === o.vehicleId);
  if (!pose || !o) return;
  const p = wagonCargoPoint(s.vehicles[o.vehicleId], pose),
    up = heightOffset(RAIL_LEVEL);
  stream.addChild(
    createQuarryStream(frame, site.angle, {
      x: p.x + up.x - site.x,
      y: p.y + up.y - site.y,
    }),
  );
}

function createLayers(ctx: WorldContext) {
  const site = quarryPlacement(ctx.network),
    motion = new Container(),
    stream = new Container();
  for (const layer of [motion, stream]) layer.position.set(site.x, site.y);
  const { world, dynamic } = ctx.layers;
  world.addChildAt(stream, world.getChildIndex(dynamic) + 1);
  const foreground = world.children.find(
    (c) => c.label === 'scenery:quarry:overhead:foreground',
  )!;
  world.addChildAt(motion, world.getChildIndex(foreground));
  return { site, motion, stream };
}
