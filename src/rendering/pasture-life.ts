import { animal } from './village-livestock';
import { phase } from './forwarding-life';
import { visibleNear } from './camera-transform';
import { ModelLayer } from './model-layer';
import { point, type PlacedPart } from './modular/assembly';
import { paintAssemblyParts } from './modular/drawing';
import { poseAssembly } from './gpu/gpu-pose';
import type { WorldContext, CameraView } from './world-view-types';

type Grazer = {
  layer: ModelLayer;
  horse: boolean;
  seed: number;
  yaw: number;
  offset: number;
  frame: number;
  frames: Map<number, PlacedPart[]>;
};
const herds = new WeakMap<WorldContext, Grazer[]>();
const poses = new Map<number, PlacedPart['shapes']>();

export function grazingPose(t: number) {
  const grazing =
    1 -
    phase(t, 4, 5.4) +
    phase(t, 8, 9.3) -
    phase(t, 16, 17.4) +
    phase(t, 20, 21.3);
  const walk = 2.5 * (phase(t, 5.5, 7.9) - phase(t, 17.5, 19.9));
  const flick = Math.max(0, 1 - Math.abs((t % 6) - 3));
  const swish = flick * Math.sin(((t % 6) - 3) * Math.PI * 2);
  return { walk, grazing, swish };
}

function pose(g: Grazer, frame: number) {
  const cached = g.frames.get(frame);
  if (cached) return cached;
  const { walk, grazing, swish } = grazingPose(frame / 12);
  const key = (g.horse ? 100 : 0) + (g.seed % 3);
  const index = key * 300 + frame;
  let shapes = poses.get(index);
  if (!shapes) {
    shapes = animal(g.horse, g.seed % 3, grazing, walk, swish);
    poses.set(index, shapes);
  }
  const angle = g.yaw;
  const distance = (walk * 0.34) / 2.5;
  const position = point(
    distance * Math.cos(angle),
    distance * Math.sin(angle),
  );
  const parts = [{ id: 'grazer', position, origin: point(), angle, shapes }];
  g.frames.set(frame, parts);
  return parts;
}

export function mountGrazer(
  ctx: WorldContext,
  horse: boolean,
  seed: number,
  x: number,
  y: number,
  yaw: number,
) {
  const layer = new ModelLayer();
  layer.position.set(x, y);
  ctx.layers.scenery.addChild(layer);
  const herd = herds.get(ctx) ?? [];
  if (!herd.length) herds.set(ctx, herd);
  herd.push({
    layer,
    horse,
    seed,
    yaw,
    offset: Math.floor(Math.abs(x * 13 + y * 3)),
    frame: -1,
    frames: new Map(),
  });
}

export function graze(
  ctx: WorldContext,
  view: CameraView,
  time: number,
  reduced: boolean,
) {
  const herd = herds.get(ctx);
  if (!herd) return false;
  let changed = false;
  for (const g of herd) {
    const near =
      !reduced &&
      view.scale >= 9 &&
      visibleNear(view, ctx.element, g.layer.position, 3);
    const tick = near
      ? (Math.floor(time * 12) + g.offset) % 288
      : g.seed % 2
        ? 0
        : 66;
    const frame = restFrame[tick];
    if (frame === g.frame) continue;
    g.frame = frame;
    drawGrazer(ctx, g, frame);
    changed = true;
  }
  return changed;
}

function drawGrazer(ctx: WorldContext, g: Grazer, frame: number) {
  const parts = pose(g, frame);
  if (!poseAssembly(g.layer, parts, ctx.artwork.platform))
    paintAssemblyParts(g.layer, parts, true, ctx.artwork.platform, true, false);
}

const restFrame = Array.from({ length: 288 }, (_, i) => {
  const { grazing, walk, swish } = grazingPose(i / 12);
  if (!swish && grazing === 1) return walk === 0 ? 0 : 144;
  return i;
});
