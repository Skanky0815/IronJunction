import type { Container, Matrix } from './scene';
import type { GameState } from '../shared/types';
import { gpuView, view } from './gpu/gpu-model';
import { renderVehiclePoses as vehiclePoses } from './render-vehicle-poses';
import { siteGrid, sitesNear } from './vegetation-visibility';
import {
  clearingFade,
  clearingTarget,
  setVegetationClearing,
} from './vegetation-clearing';
import type {
  ClearingBox,
  ClearingTarget,
  ClearingTree,
  ClearingView,
} from './vegetation-clearing';
import type { Camera } from './world-view-camera';
import type { WorldContext } from './world-view-types';
import { modelTreesOf } from './world-view-model-trees';
import { loadForestModels } from './trees/forest-loader';
import { fillClearingMask } from './clearing-focus';

export type ClearingSite = ClearingTree & { box: ClearingBox };

const FADED = 0.5;
const REACH = 30;
const registered = new WeakMap<
  Container,
  ReturnType<typeof siteGrid<ClearingSite>>
>();

export function registerClearingSites(layer: Container, sites: ClearingSite[]) {
  registered.set(layer, siteGrid(sites));
}

const stageToWorld = () => view.uniforms.uStageToWorld as Matrix;

function screenOf(ctx: WorldContext) {
  return {
    width: ctx.element.clientWidth,
    height: ctx.element.clientHeight,
  };
}

function centres(ctx: WorldContext, camera: Camera, s: GameState) {
  const { width, height } = screenOf(ctx);
  const middle = { x: width / 2, y: height / 2 };
  const id = camera.follow.id;
  const pose = id ? vehiclePoses(s).find((p) => p.id === id) : undefined;
  if (!pose || pose.offstage) return [middle];
  return [middle, stageToWorld().applyInverse({ x: pose.x, y: pose.y })];
}

function clearingArea(ctx: WorldContext, camera: Camera, s: GameState) {
  const screen = screenOf(ctx);
  const [first, ...rest] = centres(ctx, camera, s).map((p) =>
    clearingTarget(p, camera.view.scale, screen),
  );
  return rest.reduce(
    (a, b) => ({
      left: Math.min(a.left, b.left),
      top: Math.min(a.top, b.top),
      right: Math.max(a.right, b.right),
      bottom: Math.max(a.bottom, b.bottom),
      strength: a.strength,
    }),
    first,
  );
}

function nearSites(ctx: WorldContext, target: ClearingTarget) {
  const grid = registered.get(ctx.layers.woodland);
  return grid ? sitesNear(grid, worldBox(target)) : [];
}

function worldBox(target: ClearingTarget) {
  const m = stageToWorld();
  const points = [
    [target.left, target.top],
    [target.right, target.top],
    [target.right, target.bottom],
    [target.left, target.bottom],
  ].map(([x, y]) => m.apply({ x, y }));
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y);
  return {
    left: Math.min(...xs) - REACH,
    right: Math.max(...xs) + REACH,
    top: Math.min(...ys) - REACH,
    bottom: Math.max(...ys) + REACH,
  };
}

function clearingViewOf(ctx: WorldContext): ClearingView {
  const { sin, cos } = gpuView(),
    m = stageToWorld();
  return {
    axes: { sin, cos, height: (view.uniforms.uView as Float32Array)[3] },
    project: (p) => m.applyInverse(p),
    screen: screenOf(ctx),
  };
}

function fadeModelTrees(ctx: WorldContext, target: ClearingTarget) {
  const trees = modelTreesOf(ctx.layers.woodland);
  if (!trees.length) return;
  const clearingView = target.strength > 0 ? clearingViewOf(ctx) : null;
  let faded = 0;
  for (const tree of trees) {
    const gone =
      !!clearingView &&
      clearingFade(tree, tree.box, target, clearingView) > FADED;
    tree.object.visible = !gone;
    if (gone) faded++;
  }
  ctx.element.dataset.fadedModelTreeCount = String(faded);
}

function fadedCount(ctx: WorldContext, target: ClearingTarget) {
  if (target.strength <= 0) return 0;
  const clearingView = clearingViewOf(ctx);
  return nearSites(ctx, target).filter(
    (site) => clearingFade(site, site.box, target, clearingView) > FADED,
  ).length;
}

export function createClearing(ctx: WorldContext, camera: Camera) {
  let fading = true;
  return (s: GameState) => {
    const screen = screenOf(ctx);
    const target = clearingArea(ctx, camera, s),
      grown = loadForestModels(
        ctx,
        camera.cabOrigin ??
          stageToWorld().apply({ x: screen.width / 2, y: screen.height / 2 }),
      );
    if (camera.cab) target.strength = 0;
    const masked =
      target.strength > 0 &&
      fillClearingMask(
        s,
        target,
        worldBox(target),
        stageToWorld(),
        screen,
        ctx.network,
      );
    if (fading || target.strength > 0) fadeModelTrees(ctx, target);
    fading = target.strength > 0;
    if (!setVegetationClearing(target, screen)) return grown || masked;
    const data = ctx.element.dataset;
    data.vegetationClearing = target.strength.toFixed(2);
    data.fadedVegetationCount = String(fadedCount(ctx, target));
    return true;
  };
}
