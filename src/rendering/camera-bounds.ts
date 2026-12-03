import type { Network } from '../shared/types';
import type { CameraView } from './world-view-types';
import { hiddenLimits, lineEnds, sceneBox, siteBox } from './camera-scene';
import type { Box } from './camera-scene';

export const LINE_END_HIDDEN = 500;
const SITE_MARGIN = 80;
export const MAX_SCALE = 32;

export type CameraBounds = Box;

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
  return Math.max(
    width / (bounds.maxX - bounds.minX),
    height / (bounds.maxY - bounds.minY),
  );
}

function clampAxis(
  t: number,
  scale: number,
  size: number,
  min: number,
  max: number,
) {
  return Math.min(-min * scale, Math.max(size - max * scale, t));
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
  view.tx = clampAxis(view.tx, view.scale, width, bounds.minX, bounds.maxX);
  view.ty = clampAxis(view.ty, view.scale, height, bounds.minY, bounds.maxY);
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
