import type { Container, Matrix } from 'pixi.js';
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

function centre(ctx: WorldContext, camera: Camera, s: GameState) {
  const id = camera.follow.id;
  const pose = id ? vehiclePoses(s).find((p) => p.id === id) : undefined;
  if (pose && !pose.offstage)
    return stageToWorld().applyInverse({ x: pose.x, y: pose.y });
  const { width, height } = screenOf(ctx);
  return { x: width / 2, y: height / 2 };
}

function nearSites(ctx: WorldContext, target: ClearingTarget) {
  const grid = registered.get(ctx.layers.woodland);
  if (!grid) return [];
  const m = stageToWorld();
  const points = [
    [target.left, target.top],
    [target.right, target.top],
    [target.right, target.bottom],
    [target.left, target.bottom],
  ].map(([x, y]) => m.apply({ x, y }));
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y);
  return sitesNear(grid, {
    left: Math.min(...xs) - REACH,
    right: Math.max(...xs) + REACH,
    top: Math.min(...ys) - REACH,
    bottom: Math.max(...ys) + REACH,
  });
}

function fadedCount(ctx: WorldContext, target: ClearingTarget) {
  if (target.strength <= 0) return 0;
  const { sin, cos } = gpuView(),
    m = stageToWorld();
  const clearingView: ClearingView = {
    axes: { sin, cos, height: (view.uniforms.uView as Float32Array)[3] },
    project: (p) => m.applyInverse(p),
    screen: screenOf(ctx),
  };
  return nearSites(ctx, target).filter(
    (site) => clearingFade(site, site.box, target, clearingView) > FADED,
  ).length;
}

export function createClearing(ctx: WorldContext, camera: Camera) {
  return (s: GameState) => {
    const screen = screenOf(ctx);
    const target = clearingTarget(
      centre(ctx, camera, s),
      camera.view.scale,
      screen,
    );
    if (!setVegetationClearing(target, screen)) return false;
    const data = ctx.element.dataset;
    data.vegetationClearing = target.strength.toFixed(2);
    data.fadedVegetationCount = String(fadedCount(ctx, target));
    return true;
  };
}
