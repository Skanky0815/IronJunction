import type { Network } from '../shared/types';
import type { CameraView } from './world-view-types';
import { centerOn, toWorld } from './camera-transform';
import { hiddenLimits, portalEnds, sceneBox, siteBox } from './camera-scene';
import type { SceneBounds } from './camera-scene';

export const PORTAL_MARGIN = 30;
const SITE_MARGIN = 120;
export const MAX_SCALE = 48;
export const OVERVIEW_WIDTH = 500;

export type CameraBounds = SceneBounds;

const cache = new WeakMap<Network, CameraBounds>();

export function cameraBounds(network: Network): CameraBounds {
  const cached = cache.get(network);
  if (cached) return cached;
  const ends = portalEnds(network, PORTAL_MARGIN);
  const site = siteBox(network, ends, SITE_MARGIN);
  const bounds = sceneBox(site, hiddenLimits(site, ends));
  cache.set(network, bounds);
  return bounds;
}

export const overviewScale = (width: number, squash = 1) =>
  width / OVERVIEW_WIDTH / Math.sqrt(Math.min(1, squash));

export function minimumScale(
  bounds: CameraBounds,
  width: number,
  height: number,
  squash = 1,
) {
  const x = width / (bounds.maxX - bounds.minX),
    y = height / (bounds.maxY - bounds.minY);
  let scale = Math.min(x, y);
  if (bounds.lockX) scale = Math.max(scale, x);
  if (bounds.lockY) scale = Math.max(scale, y);
  return Math.max(overviewScale(width, squash), scale);
}

type Axis = { size: number; min: number; max: number; locked: boolean };

function clampAxis(t: number, scale: number, axis: Axis) {
  const { size, min, max } = axis;
  if (axis.locked) {
    const a = -min * scale,
      b = size - max * scale;
    return Math.min(Math.max(a, b), Math.max(Math.min(a, b), t));
  }
  const view = size / scale;
  const keep = Math.min(view, max - min) / 2;
  const low = -(max - keep) * scale,
    high = -(min - view + keep) * scale;
  return Math.min(high, Math.max(low, t));
}

export function clampView(
  view: CameraView,
  bounds: CameraBounds,
  width: number,
  height: number,
) {
  if (width <= 0 || height <= 0) return;
  if (
    Math.abs(Math.sin(view.rotation ?? 0)) > 1e-6 ||
    Math.cos(view.rotation ?? 0) < 0
  )
    return clampTurned(view, bounds, width, height);
  view.scale = Math.min(
    MAX_SCALE,
    Math.max(minimumScale(bounds, width, height, view.squash), view.scale),
  );
  view.tx = clampAxis(view.tx, view.scale, {
    size: width,
    min: bounds.minX,
    max: bounds.maxX,
    locked: bounds.lockX,
  });
  view.ty = clampAxis(view.ty, view.scale, {
    size: height,
    min: bounds.minY,
    max: bounds.maxY,
    locked: bounds.lockY,
  });
}

type Sized = { clientWidth: number; clientHeight: number };

export function elementMinimumScale(
  network: Network,
  element: Sized,
  squash = 1,
) {
  return minimumScale(
    cameraBounds(network),
    element.clientWidth,
    element.clientHeight,
    squash,
  );
}

export function clampToElement(
  view: CameraView,
  network: Network,
  element: Sized,
) {
  clampView(
    view,
    cameraBounds(network),
    element.clientWidth,
    element.clientHeight / (view.squash ?? 1),
  );
}

function clampTurned(
  view: CameraView,
  bounds: CameraBounds,
  width: number,
  height: number,
) {
  const c = Math.abs(Math.cos(view.rotation ?? 0)),
    s = Math.abs(Math.sin(view.rotation ?? 0)),
    w = bounds.maxX - bounds.minX,
    h = bounds.maxY - bounds.minY;
  const min = Math.max(
    overviewScale(width, view.squash),
    Math.min(width / (w * c + h * s), height / (w * s + h * c)),
  );
  view.scale = Math.min(MAX_SCALE, Math.max(min, view.scale));
  const size = { clientWidth: width, clientHeight: height };
  const flat = { ...view, squash: 1 };
  const center = toWorld(flat, { x: width / 2, y: height / 2 });
  const clamped = {
    x: Math.min(bounds.maxX, Math.max(bounds.minX, center.x)),
    y: Math.min(bounds.maxY, Math.max(bounds.minY, center.y)),
  };
  Object.assign(view, centerOn(flat, clamped, size));
}
