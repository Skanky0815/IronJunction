import type { Point } from '../shared/types';
import type { CameraView } from './world-view-types';
import { DEFAULT_ELEVATION } from './modular/assembly';

type Viewport = { clientWidth: number; clientHeight: number };

export function toScreen(view: CameraView, p: Point): Point {
  const c = Math.cos(view.rotation ?? 0),
    s = Math.sin(view.rotation ?? 0);
  return {
    x: (p.x * c - p.y * s) * view.scale + view.tx,
    y: ((p.x * s + p.y * c) * view.scale + view.ty) * (view.squash ?? 1),
  };
}

export function toWorld(view: CameraView, q: Point): Point {
  const c = Math.cos(view.rotation ?? 0),
    s = Math.sin(view.rotation ?? 0),
    x = (q.x - view.tx) / view.scale,
    y = (q.y / (view.squash ?? 1) - view.ty) / view.scale;
  return { x: x * c + y * s, y: -x * s + y * c };
}

export function eventToWorld(
  view: CameraView,
  element: HTMLElement,
  e: { clientX: number; clientY: number },
) {
  const rect = element.getBoundingClientRect();
  return toWorld(view, { x: e.clientX - rect.left, y: e.clientY - rect.top });
}

export type ScreenAnchor = { x: number; y: number };
export const SCREEN_CENTER: ScreenAnchor = { x: 0.5, y: 0.5 };

export function centerOn(
  view: CameraView,
  p: Point,
  size: Viewport,
  anchor = SCREEN_CENTER,
) {
  const q = toScreen({ ...view, tx: 0, ty: 0, squash: 1 }, p);
  return {
    tx: size.clientWidth * anchor.x - q.x,
    ty: (size.clientHeight * anchor.y) / (view.squash ?? 1) - q.y,
  };
}

export function visibleNear(
  view: CameraView,
  viewport: Viewport,
  p: Point,
  radius: number,
) {
  const q = toScreen(view, p),
    r = radius * view.scale;
  return (
    q.x + r >= 0 &&
    q.y + r >= 0 &&
    q.x - r <= viewport.clientWidth &&
    q.y - r <= viewport.clientHeight
  );
}

export function visibleWorld(view: CameraView, viewport: Viewport) {
  const corners = [
    [0, 0],
    [viewport.clientWidth, 0],
    [0, viewport.clientHeight],
    [viewport.clientWidth, viewport.clientHeight],
  ].map(([x, y]) => toWorld(view, { x, y }));
  return {
    left: Math.min(...corners.map((p) => p.x)),
    right: Math.max(...corners.map((p) => p.x)),
    top: Math.min(...corners.map((p) => p.y)),
    bottom: Math.max(...corners.map((p) => p.y)),
  };
}

export function liftedGround(
  view: CameraView,
  p: { x: number; y: number; z: number },
): Point {
  const elevation = view.elevation ?? DEFAULT_ELEVATION,
    slant = Math.max(0, Math.cos(elevation) / Math.sin(elevation)),
    rotation = view.rotation ?? 0;
  return {
    x: p.x - p.z * slant * Math.sin(rotation),
    y: p.y - p.z * slant * Math.cos(rotation),
  };
}

export const toScreenAt = (
  view: CameraView,
  p: { x: number; y: number; z: number },
) => toScreen(view, liftedGround(view, p));
