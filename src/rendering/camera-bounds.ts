import type { Network } from '../shared/types';
import type { CameraView } from './world-view-types';
import { hiddenLimits, lineEnds, sceneBox, siteBox } from './camera-scene';
import type { SceneBounds } from './camera-scene';

export const LINE_END_HIDDEN = 500;
const SITE_MARGIN = 120;
export const MAX_SCALE = 32;

export type CameraBounds = SceneBounds;

const cache = new WeakMap<Network, CameraBounds>();

export function cameraBounds(network: Network): CameraBounds {
  const cached = cache.get(network);
  if (cached) return cached;
  const ends = lineEnds(network);
  const site = siteBox(network, ends, SITE_MARGIN);
  const bounds = sceneBox(site, hiddenLimits(site, ends, LINE_END_HIDDEN));
  cache.set(network, bounds);
  return bounds;
}

export function minimumScale(
  bounds: CameraBounds,
  width: number,
  height: number,
) {
  const x = width / (bounds.maxX - bounds.minX),
    y = height / (bounds.maxY - bounds.minY);
  let scale = Math.min(x, y);
  if (bounds.lockX) scale = Math.max(scale, x);
  if (bounds.lockY) scale = Math.max(scale, y);
  return scale;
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
  view.scale = Math.min(
    MAX_SCALE,
    Math.max(minimumScale(bounds, width, height), view.scale),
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

export function elementMinimumScale(network: Network, element: Sized) {
  return minimumScale(
    cameraBounds(network),
    element.clientWidth,
    element.clientHeight,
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
    element.clientHeight,
  );
}
