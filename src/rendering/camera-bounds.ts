import { KLEINWALDE_SPAN, kleinwaldeCenter } from './kleinwalde-camera';
import type { Network, TrackGeometry } from '../shared/types';
import { westhafenScenery, WESTHAFEN_NORTH } from './westhafen-sites';
import type { CameraView } from './world-view-types';
import { centerOn, toWorld } from './camera-transform';
import { hiddenLimits, portalEnds, sceneBox, siteBox } from './camera-scene';
import type { SceneBounds } from './camera-scene';

export const PORTAL_MARGIN = 30;
const SITE_MARGIN = 120;
const SIDE_MARGIN = 50;
export const MAX_SCALE = 96;
export const OVERVIEW_WIDTH = 500;
const OVERVIEW_HEIGHT = 1500;

export type CameraBounds = SceneBounds & { approach?: TrackGeometry };

const cache = new WeakMap<Network, CameraBounds>();

export function cameraBounds(network: Network): CameraBounds {
  const cached = cache.get(network);
  if (cached) return cached;
  const ends = portalEnds(network, PORTAL_MARGIN);
  const site = siteBox(network, ends, SITE_MARGIN);
  const bounds: CameraBounds = sceneBox(site, hiddenLimits(site, ends));
  if (network.stations?.[0]?.id === 'kw')
    bounds.approach = network.edges.line.geometry;
  if (bounds.lockX && !bounds.lockY) {
    bounds.minY += SITE_MARGIN - SIDE_MARGIN;
    bounds.maxY -= SITE_MARGIN - SIDE_MARGIN;
  }
  if (network.quay && westhafenScenery()) {
    bounds.minY = Math.min(bounds.minY, WESTHAFEN_NORTH);
    bounds.maxY = Math.max(
      bounds.maxY,
      network.quay.start.y + network.quay.length + 340,
    );
  }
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
  if (bounds.approach) return Math.hypot(width, height) / KLEINWALDE_SPAN;
  const x = width / (bounds.maxX - bounds.minX),
    y = height / (bounds.maxY - bounds.minY);
  let scale = Math.min(x, y);
  if (bounds.lockX) scale = Math.max(scale, x);
  if (bounds.lockY) scale = Math.max(scale, y);
  return Math.max(
    overviewScale(width, squash),
    height / (OVERVIEW_HEIGHT * Math.sqrt(Math.min(1, squash))),
    scale,
  );
}

function limitCenter(value: number, min: number, max: number, span: number) {
  const inset = Math.min(max - min, span) / 2;
  return Math.max(min + inset, Math.min(max - inset, value));
}

function sideSpan(bounds: CameraBounds, projected: number) {
  if (!bounds.lockX) return 0;
  return Math.min(projected, (bounds.maxY - bounds.minY) / 2);
}

export function clampView(
  view: CameraView,
  bounds: CameraBounds,
  width: number,
  height: number,
) {
  if (width <= 0 || height <= 0) return;
  const flat = { ...view, squash: 1 };
  const center = toWorld(flat, { x: width / 2, y: height / 2 });
  const min = minimumScale(bounds, width, height, view.squash);
  view.scale = Math.min(MAX_SCALE, Math.max(min, view.scale));
  const { x, y } = bounds.approach
    ? kleinwaldeCenter(
        bounds.approach,
        center,
        Math.hypot(width, height) / (2 * view.scale),
      )
    : boundedCenter(view, bounds, width, height, center);
  if (flat.scale === view.scale && x === center.x && y === center.y) return;
  flat.scale = view.scale;
  const size = { clientWidth: width, clientHeight: height };
  Object.assign(view, centerOn(flat, { x, y }, size));
}

function boundedCenter(
  view: CameraView,
  bounds: CameraBounds,
  width: number,
  height: number,
  center: { x: number; y: number },
) {
  const c = Math.abs(Math.cos(view.rotation ?? 0)),
    s = Math.abs(Math.sin(view.rotation ?? 0));
  const spanX = bounds.lockX ? Math.min(width / c, height / s) / view.scale : 0;
  const spanY = bounds.lockY
    ? Math.min(height / c, width / s) / view.scale
    : sideSpan(bounds, (height * c + width * s) / view.scale);
  const x = limitCenter(center.x, bounds.minX, bounds.maxX, spanX);
  const y = limitCenter(center.y, bounds.minY, bounds.maxY, spanY);
  return { x, y };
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
    element.clientHeight / squash,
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
