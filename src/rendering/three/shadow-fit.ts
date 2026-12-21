import { CAB_SHADOW } from './cab-detail';
import { toWorld } from '../camera-transform';
import type { CameraView } from '../world-view-types';
import { viewSlant } from './three-projection';

export type Vec3 = { x: number; y: number; z: number };
type Viewport = { clientWidth: number; clientHeight: number };

export const SHADOW_MAP_SIZE = 4096;
export const shadowMapSize = (pixelRatio: number) =>
  pixelRatio > 1.25 ? SHADOW_MAP_SIZE : SHADOW_MAP_SIZE / 2;
export const MODEL_CEILING = 40;
export const MIN_SUN_HEIGHT = 0.12;
const MARGIN = 4;
const SIZE_STEPS = 4;
const NORMAL_BIAS_TEXELS = 1.5;
const DEPTH_BIAS_TEXELS = 1;

const dot = (a: Vec3, b: Vec3) => a.x * b.x + a.y * b.y + a.z * b.z;
const along = (p: Vec3, axis: Vec3, t: number) => ({
  x: p.x + axis.x * t,
  y: p.y + axis.y * t,
  z: p.z + axis.z * t,
});

export function sunDirection(sun: ArrayLike<number>): Vec3 {
  const z = Math.max(sun[2], MIN_SUN_HEIGHT),
    n = Math.hypot(sun[0], sun[1], z) || 1;
  return { x: sun[0] / n, y: sun[1] / n, z: z / n };
}

export function lightAxes(direction: Vec3) {
  const n = Math.hypot(direction.x, direction.y) || 1,
    x = { x: -direction.y / n, y: direction.x / n, z: 0 };
  const y = {
    x: direction.y * x.z - direction.z * x.y,
    y: direction.z * x.x - direction.x * x.z,
    z: direction.x * x.y - direction.y * x.x,
  };
  return { x, y };
}

export function visibleVolume(view: CameraView, size: Viewport): Vec3[] {
  const rotation = view.rotation ?? 0,
    rise = viewSlant(view) * MODEL_CEILING,
    dx = Math.sin(rotation) * rise,
    dy = Math.cos(rotation) * rise;
  return [
    [0, 0],
    [size.clientWidth, 0],
    [0, size.clientHeight],
    [size.clientWidth, size.clientHeight],
  ].flatMap(([x, y]) => {
    const g = toWorld(view, { x, y });
    return [
      { x: g.x, y: g.y, z: 0 },
      { x: g.x + dx, y: g.y + dy, z: MODEL_CEILING },
    ];
  });
}

export function quantizedRadius(radius: number) {
  return Math.pow(2, Math.ceil(Math.log2(radius) * SIZE_STEPS) / SIZE_STEPS);
}

function boundingSphere(points: Vec3[]) {
  const sum = points.reduce((a, p) => along(a, p, 1), { x: 0, y: 0, z: 0 }),
    center = {
      x: sum.x / points.length,
      y: sum.y / points.length,
      z: sum.z / points.length,
    };
  const radius = Math.max(
    ...points.map((p) =>
      Math.hypot(p.x - center.x, p.y - center.y, p.z - center.z),
    ),
  );
  return { center, radius };
}

export function snapToTexels(center: Vec3, direction: Vec3, texel: number) {
  const axes = lightAxes(direction);
  let out = center;
  for (const axis of [axes.x, axes.y]) {
    const d = dot(out, axis);
    out = along(out, axis, Math.round(d / texel) * texel - d);
  }
  return out;
}

export type ShadowFit = {
  direction: Vec3;
  center: Vec3;
  half: number;
  texel: number;
  distance: number;
  far: number;
  bias: number;
  normalBias: number;
};

export function fitShadow(
  points: Vec3[],
  sun: ArrayLike<number>,
  mapSize = SHADOW_MAP_SIZE,
): ShadowFit {
  const direction = sunDirection(sun),
    sphere = boundingSphere(points),
    half = quantizedRadius(sphere.radius + MARGIN),
    texel = (2 * half) / mapSize,
    distance = half + MODEL_CEILING / direction.z + MARGIN,
    far = distance + half + MARGIN;
  return {
    direction,
    center: snapToTexels(sphere.center, direction, texel),
    half,
    texel,
    distance,
    far,
    bias: (-DEPTH_BIAS_TEXELS * texel) / far,
    normalBias: NORMAL_BIAS_TEXELS * texel,
  };
}

function covers(fit: ShadowFit, points: Vec3[]) {
  const { center, half, direction } = fit;
  const axes = lightAxes(direction);
  return points.every((p) => {
    const d = { x: p.x - center.x, y: p.y - center.y, z: p.z - center.z };
    return (
      Math.hypot(d.x, d.y) <= half - MARGIN &&
      Math.abs(dot(d, axes.x)) <= half - MARGIN &&
      Math.abs(dot(d, axes.y)) <= half - MARGIN &&
      Math.abs(dot(d, direction)) <= half
    );
  });
}

export function fitCameraShadow(
  view: CameraView,
  size: Viewport,
  sun: ArrayLike<number>,
  mapSize = SHADOW_MAP_SIZE,
  previous?: ShadowFit,
) {
  const points = visibleVolume(view, size),
    fit = fitShadow(points, sun, mapSize);
  if (
    previous &&
    previous.texel === fit.texel &&
    previous.half === fit.half &&
    previous.direction.x === fit.direction.x &&
    previous.direction.y === fit.direction.y &&
    previous.direction.z === fit.direction.z &&
    covers(previous, points)
  )
    return previous;
  return fit;
}

export function createShadowFitter(size: Viewport, mapSize: number) {
  let previous: ShadowFit | undefined,
    rotation: number | undefined,
    elevation: number | undefined;
  return (
    view: CameraView,
    light: ArrayLike<number>,
    cab?: { x: number; y: number },
  ) => {
    if (cab) return cabFit(cab, light, mapSize);
    const stable = rotation === view.rotation && elevation === view.elevation;
    previous = fitCameraShadow(
      view,
      size,
      light,
      mapSize,
      stable ? previous : undefined,
    );
    rotation = view.rotation;
    elevation = view.elevation;
    return previous;
  };
}

function cabFit(
  cab: { x: number; y: number },
  light: ArrayLike<number>,
  mapSize: number,
) {
  const x = Math.round(cab.x / 8) * 8,
    y = Math.round(cab.y / 8) * 8;
  return fitShadow(
    [
      { x: x - CAB_SHADOW, y, z: 0 },
      { x: x + CAB_SHADOW, y, z: MODEL_CEILING },
    ],
    light,
    mapSize,
  );
}
