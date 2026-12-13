import { describe, expect, it } from 'vitest';
import { daylightAt } from '../../src/rendering/daylight';
import { centerOn } from '../../src/rendering/camera-transform';
import {
  createShadowFitter,
  fitCameraShadow,
  lightAxes,
  MIN_SUN_HEIGHT,
  MODEL_CEILING,
  quantizedRadius,
  SHADOW_MAP_SIZE,
  shadowMapSize,
  sunDirection,
  visibleVolume,
} from '../../src/rendering/three/shadow-fit';
import type { Vec3 } from '../../src/rendering/three/shadow-fit';

const size = { clientWidth: 1440, clientHeight: 900 };
const NOON = [-0.4, -0.5, 0.76, 1];
const dot = (a: Vec3, b: Vec3) => a.x * b.x + a.y * b.y + a.z * b.z;
const sub = (a: Vec3, b: Vec3) => ({
  x: a.x - b.x,
  y: a.y - b.y,
  z: a.z - b.z,
});

function viewAt(x: number, y: number, scale: number, rotation = Math.PI / 4) {
  const base = { scale, rotation, elevation: 1.07, squash: 0.97, tx: 0, ty: 0 };
  return { ...base, ...centerOn(base, { x, y }, size) };
}

describe('sun shadow fit', () => {
  it('covers the whole visible volume with the shadow camera', () => {
    for (const scale of [2.9, 12, 48])
      for (const hour of [8, 12, 17]) {
        const day = daylightAt(hour * 3600),
          view = viewAt(600, 310, scale),
          fit = fitCameraShadow(view, size, [...day.sun, day.direct]),
          axes = lightAxes(fit.direction);
        for (const p of visibleVolume(view, size)) {
          const d = sub(p, fit.center),
            depth = fit.distance - dot(d, fit.direction);
          expect(Math.abs(dot(d, axes.x))).toBeLessThanOrEqual(fit.half);
          expect(Math.abs(dot(d, axes.y))).toBeLessThanOrEqual(fit.half);
          expect(depth).toBeGreaterThan(MODEL_CEILING / fit.direction.z);
          expect(depth).toBeLessThan(fit.far);
        }
      }
  });

  it('reuses a covered shadow volume until the viewport or sun leaves it', () => {
    const fit = createShadowFitter(size, SHADOW_MAP_SIZE);
    const first = fit(viewAt(600, 310, 6), NOON);
    expect(fit(viewAt(600.1, 310, 6), NOON)).toBe(first);
    const moved = fit(viewAt(900, 310, 6), NOON);
    expect(moved).not.toBe(first);
    const sun = [0.6, -0.5, 0.76, 1];
    const afternoon = fit(viewAt(900, 310, 6), sun);
    expect(afternoon).not.toBe(moved);
    expect(fit(viewAt(900, 310, 12), sun).half).toBeLessThan(afternoon.half);
  });

  it('refits after rotation and tilt', () => {
    const fit = createShadowFitter(size, SHADOW_MAP_SIZE);
    const view = viewAt(600, 310, 8);
    const first = fit(view, NOON);
    const turned = { ...view, rotation: view.rotation + 0.001 };
    const second = fit(turned, NOON);
    expect(second).not.toBe(first);
    const third = fit({ ...turned, elevation: 1.071 }, NOON);
    expect(third).not.toBe(second);
  });

  it('keeps full shadow resolution when panning close to the station', () => {
    const fit = createShadowFitter(size, SHADOW_MAP_SIZE);
    const close = viewAt(600, 310, 24);
    const next = viewAt(600.1, 310, 24);
    const first = fit(close, NOON);
    expect(fit(next, NOON)).toBe(first);
    expect(first.texel).toBe(fitCameraShadow(next, size, NOON).texel);
    const far = viewAt(770, 310, 24);
    expect(fit(far, NOON)).toEqual(fitCameraShadow(far, size, NOON));
  });

  it('keeps one texel grid while panning, so shadows do not shimmer', () => {
    const first = fitCameraShadow(viewAt(600, 310, 12), size, NOON),
      axes = lightAxes(first.direction);
    for (const [dx, dy] of [
      [0.013, 0],
      [3.7, -1.9],
      [41.23, 17.77],
    ]) {
      const next = fitCameraShadow(viewAt(600 + dx, 310 + dy, 12), size, NOON),
        moved = sub(next.center, first.center);
      expect(next.texel).toBe(first.texel);
      for (const axis of [axes.x, axes.y]) {
        const steps = dot(moved, axis) / first.texel;
        expect(Math.abs(steps - Math.round(steps))).toBeLessThan(1e-6);
      }
    }
  });

  it('keeps its size while the camera turns', () => {
    const sizes = [0, 0.3, 1.1, 2.4, 3.9, 5.5].map(
      (rotation) =>
        fitCameraShadow(viewAt(600, 310, 12, rotation), size, NOON).half,
    );
    expect(new Set(sizes).size).toBe(1);
  });

  it('resolves shadows near screen resolution over the zoom range', () => {
    for (const scale of [2.9, 6, 12, 24, 48])
      for (const ratio of [1, 2]) {
        const view = viewAt(600, 310, scale),
          map = shadowMapSize(ratio),
          fit = fitCameraShadow(view, size, NOON, map);
        expect(fit.texel * scale * ratio).toBeLessThan(2.6);
        expect(fit.normalBias).toBeCloseTo(1.5 * fit.texel, 9);
        expect(fit.bias).toBeLessThan(0);
        expect(-fit.bias * fit.far).toBeCloseTo(fit.texel, 9);
      }
  });

  it('halves the shadow map on plain displays', () => {
    expect(shadowMapSize(1)).toBe(2048);
    expect(shadowMapSize(2)).toBe(4096);
    for (const scale of [48]) {
      const fit = fitCameraShadow(viewAt(600, 310, scale), size, NOON);
      expect(fit.normalBias).toBeCloseTo(1.5 * fit.texel, 9);
      expect(fit.bias).toBeLessThan(0);
      expect(-fit.bias * fit.far).toBeCloseTo(fit.texel, 9);
    }
  });

  it('changes size only in coarse steps', () => {
    expect(quantizedRadius(100)).toBe(quantizedRadius(101));
    expect(quantizedRadius(64)).toBe(64);
    expect(quantizedRadius(65) / 64).toBeCloseTo(Math.pow(2, 0.25), 9);
  });

  it('never aims the light from below the horizon', () => {
    const night = daylightAt(2 * 3600),
      direction = sunDirection(night.sun);
    expect(night.direct).toBe(0);
    expect(direction.z).toBeGreaterThan(MIN_SUN_HEIGHT * 0.95);
    expect(Math.hypot(direction.x, direction.y, direction.z)).toBeCloseTo(1, 9);
  });

  it('stays within one shadow map of at most 4096 texels', () => {
    expect(SHADOW_MAP_SIZE).toBeLessThanOrEqual(4096);
  });
});
