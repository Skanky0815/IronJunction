import { gpuLift } from './gpu/gpu-routing';
import { animateLoading } from './loading-animation';
import { quarryFlow } from './quarry-flow';
import { RAIL_LEVEL } from './track-style';
import { visibleNear } from './camera-transform';
import { wagonCargoPoint } from './wagon-cargo-point';
import { vehiclePoses } from '../simulation/track';
import { Container } from './scene';
import type { GameState } from '../shared/types';
import type { CameraView, WorldContext } from './world-view-types';
import { quarryPlants, type QuarryPlant } from './quarry-placement';
import { createOverheadMotion } from './quarry-overhead-drawing';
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
const reduced =
  typeof matchMedia === 'function'
    ? matchMedia('(prefers-reduced-motion: reduce)')
    : undefined;
function animateSite(ctx: WorldContext, site: QuarryPlant) {
  const { motion, stream } = createLayers(ctx, site);
  const palette = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  let key = '';
  let shapeKey = '';
  return (s: GameState, view: CameraView) => {
    const frame = quarryWorldFrame(s, site),
      visible = !!ctx.props.current.cabLook || onScreen(ctx, view, site);
    const changed = motion.visible !== visible;
    motion.visible = visible;
    stream.visible = visible && !!frame.flow;
    const detail =
      !reduced?.matches && (view.scale >= 7 || !!ctx.props.current.cabLook);
    markPhase(ctx, site, frame.phase);
    const shape = frame.gate + '/' + Math.round(frame.stock * 1000);
    const next =
      shape + '/' + (frame.flow ? (detail ? frame.time : 'flow') : 'rest');
    if (!visible || key === next) return changed;
    key = next;
    if (shape !== shapeKey) {
      shapeKey = shape;
      gpuLift(site.z, () => paintMotion(ctx, motion, frame, site.angle));
    }
    if (frame.flow)
      gpuLift(site.z, () =>
        paintStream(stream, frame, site, s, detail, palette),
      );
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
  frame: ReturnType<typeof quarryWorldFrame>,
  site: QuarryPlant,
  s: GameState,
  detail: boolean,
  palette: Parameters<typeof animateLoading>[4],
) {
  const id = frame.vehicleId;
  if (!id) return;
  const pose = vehiclePoses(s).find((q) => q.id === id);
  if (!pose) {
    stream.visible = false;
    return;
  }
  const p = wagonCargoPoint(s.vehicles[id], pose);
  const end = { x: p.x - site.x, y: p.y - site.y, z: p.z + RAIL_LEVEL };
  animateLoading(
    stream,
    () => quarryFlow(frame, end, detail),
    frame.time,
    0,
    palette,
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

function markPhase(ctx: WorldContext, site: QuarryPlant, phase: string) {
  const key = site.building + 'Phase';
  if (ctx.element.dataset[key] === phase) return;
  ctx.element.dataset[key] = phase;
  if (quarryPlants(ctx.network).length === 1)
    ctx.element.dataset.quarryPhase = phase;
}
