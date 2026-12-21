import { gpuLift } from './gpu/gpu-routing';
import { heightOffset } from './modular/assembly';
import { RAIL_LEVEL } from './track-style';
import { visibleNear } from './camera-transform';
import { wagonCargoPoint } from './wagon-cargo-point';
import { vehiclePoses } from '../simulation/track';
import { Container } from './scene';
import type { GameState } from '../shared/types';
import type { CameraView, WorldContext } from './world-view-types';
import { quarryPlants, type QuarryPlant } from './quarry-placement';
import {
  createOverheadMotion,
  createQuarryStream,
} from './quarry-overhead-drawing';
import { quarryWorldFrame } from './quarry-world-frame';
import type { QuarryLoadingFrame } from './quarry-overhead-state';

export function createQuarryAnimation(ctx: WorldContext) {
  const animations = quarryPlants(ctx.network).map((site) =>
    animateSite(ctx, site),
  );
  return (s: GameState, view: CameraView) => {
    let changed = false;
    for (const animate of animations) changed = animate(s, view) || changed;
    return changed;
  };
}
function animateSite(ctx: WorldContext, site: QuarryPlant) {
  const { motion, stream } = createLayers(ctx, site);
  let key = '';
  let shapeKey = '';
  return (s: GameState, view: CameraView) => {
    const frame = quarryWorldFrame(s, site),
      visible = !!ctx.props.current.cabLook || onScreen(ctx, view, site);
    const changed = motion.visible !== visible;
    motion.visible = stream.visible = visible;
    ctx.element.dataset[site.building + 'Phase'] = frame.phase;
    if (quarryPlants(ctx.network).length === 1)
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
      gpuLift(site.z, () => paintMotion(ctx, motion, frame, site.angle));
    }
    paintStream(stream, frame, site, s, frame.vehicleId);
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
  site: QuarryPlant,
  s: GameState,
  vehicleId?: string,
) {
  clear(stream);
  if (!frame.flow) return;
  if (!vehicleId) return;
  const pose = vehiclePoses(s).find((p) => p.id === vehicleId);
  if (!pose) return;
  const offset = heightOffset(site.z);
  stream.position.set(site.x + offset.x, site.y + offset.y);
  const p = wagonCargoPoint(s.vehicles[vehicleId], pose),
    up = heightOffset(RAIL_LEVEL);
  stream.addChild(
    createQuarryStream(frame, site.angle, {
      x: p.x + up.x - site.x,
      y: p.y + up.y - site.y,
    }),
  );
}

function createLayers(ctx: WorldContext, site: QuarryPlant) {
  const motion = new Container(),
    stream = new Container();
  for (const layer of [motion, stream]) layer.position.set(site.x, site.y);
  const { world, dynamic } = ctx.layers;
  world.addChildAt(stream, world.getChildIndex(dynamic) + 1);
  const foreground = world.children.find(
    (c) => c.label === 'scenery:quarry:overhead:foreground:' + site.building,
  )!;
  world.addChildAt(motion, world.getChildIndex(foreground));
  return { motion, stream };
}
