import { describe, expect, it } from 'vitest';
import {
  BufferGeometry,
  Frustum,
  Matrix4,
  Mesh,
  ShaderMaterial,
  Sphere,
  Vector3,
} from 'three';
import { centerOn } from '../../src/rendering/camera-transform';
import type { PoseTable } from '../../src/rendering/gpu/gpu-pose';
import {
  createShadowCache,
  shadowFitKey,
} from '../../src/rendering/three/shadow-cache';
import {
  fitCameraShadow,
  fitShadow,
} from '../../src/rendering/three/shadow-fit';
import {
  inShadowBox,
  shadowCasterFilter,
  shadowBox,
  worldSphere,
} from '../../src/rendering/three/three-cull';
import { boundingSphere } from '../../src/rendering/three/three-geometry';
import type { ModelGeometry } from '../../src/rendering/three/three-geometry';
import { syncLive } from '../../src/rendering/three/three-models';
import type { Live } from '../../src/rendering/three/three-models';
import { placeModel } from '../../src/rendering/three/three-placement';
import { projectionRows } from '../../src/rendering/three/three-projection';

const SUN = [-0.4, -0.5, 0.76, 1];
const VIEWPORT = { clientWidth: 1440, clientHeight: 900 };
const angled = {
  scale: 12,
  tx: 0,
  ty: 0,
  rotation: Math.PI / 4,
  elevation: Math.PI / 4,
  squash: Math.SQRT1_2,
};
const view = {
  ...angled,
  ...centerOn(angled, { x: 530, y: 285 }, VIEWPORT),
};
const corners = [0, 1, 2, 3, 4, 5, 6, 7].map(
  (i) => new Vector3(i & 1 ? 6 : -6, i & 2 ? 1.5 : -1.5, i & 4 ? 4 : 0),
);
const flat = { a: 1, b: 0, c: 0, d: 1, tx: 520, ty: 290 };

function live(pose: PoseTable | null = null): Live {
  const geometry = new BufferGeometry();
  geometry.boundingSphere = boundingSphere(
    corners.flatMap((p) => [p.x, p.y, p.z]),
  );
  const entry: ModelGeometry = {
    geometry,
    glow: false,
    panes: null,
    letters: false,
    cut: false,
    moving: null,
    seen: 0,
    uploaded: true,
    sources: new Set(),
  };
  return {
    id: 1,
    mesh: new Mesh(geometry, new ShaderMaterial()),
    entry,
    place: {
      uPlace: new Float32Array([520, 290, 0, 1]),
      uRoll: new Float32Array([1, 0, 0, 0]),
      uLift: 0,
      uText: 0,
    },
    stamp: 0,
    version: 0,
    pose,
    posed: -1,
    local: geometry.boundingSphere,
    sphere: new Sphere(),
    group: null,
    list: null,
  };
}

function frustum() {
  const projection = new Matrix4()
    .fromArray(projectionRows(view, VIEWPORT))
    .transpose();
  return new Frustum().setFromProjectionMatrix(projection);
}

describe('culling bounds of placed models', () => {
  it('keeps every vertex inside the sphere under yaw, lift and roll', () => {
    const matrix = new Matrix4(),
      local = boundingSphere(corners.flatMap((p) => [p.x, p.y, p.z])),
      roll = [Math.cos(0.5), Math.sin(0.5), 2, 0.5];
    placeModel(matrix, flat, {
      uPlace: new Float32Array([0, 0, 1.1, 1]),
      uRoll: new Float32Array(roll),
      uLift: 0.9,
    });
    const sphere = worldSphere(new Sphere(), local, matrix);
    for (const corner of corners) {
      const placed = corner.clone().applyMatrix4(matrix);
      expect(sphere.distanceToPoint(placed)).toBeLessThanOrEqual(1e-6);
    }
    const moved = local.center.clone().applyMatrix4(matrix);
    expect(sphere.center.distanceTo(moved)).toBeLessThan(1e-9);
    expect(sphere.center.distanceTo(local.center)).toBeGreaterThan(500);
    expect(sphere.radius).toBeCloseTo(local.radius, 6);
  });

  it('follows the pose table of a posed model', () => {
    const pose = {
      bounds: new Float32Array([0, 0, 2, 5]),
      version: 0,
    } as PoseTable;
    const posed = live(pose),
      matrix = new Matrix4().makeTranslation(520, 290, 0);
    syncLive(posed, matrix);
    expect(posed.sphere.center.toArray()).toEqual([520, 290, 2]);
    expect(posed.sphere.radius).toBe(5);
    pose.bounds.set([30, 0, 2, 9]);
    pose.version++;
    const before = posed.version;
    syncLive(posed, matrix);
    expect(posed.sphere.center.x).toBe(550);
    expect(posed.sphere.radius).toBe(9);
    expect(posed.version).toBe(before + 1);
  });

  it('only counts a model as changed when it moved', () => {
    const still = live(),
      matrix = new Matrix4().makeTranslation(520, 290, 0);
    syncLive(still, matrix);
    const first = still.version;
    syncLive(still, matrix.clone());
    syncLive(still, new Matrix4().makeTranslation(520 + 1e-12, 290, 0));
    expect(still.version).toBe(first);
    syncLive(still, new Matrix4().makeTranslation(521, 290, 0));
    expect(still.version).toBe(first + 1);
    expect(still.sphere.center.x).toBeCloseTo(521, 9);
  });

  it('sees models in the oblique view and drops those beside it', () => {
    const planes = frustum(),
      at = (x: number, y: number, z = 0) =>
        planes.intersectsSphere(new Sphere(new Vector3(x, y, z), 3));
    expect(at(530, 285)).toBe(true);
    expect(at(1530, 285)).toBe(false);
    expect(at(530, 1285)).toBe(false);
    expect(at(530, 285, 30)).toBe(true);
  });
});

describe('shadow casters outside the view', () => {
  const fit = fitCameraShadow(view, VIEWPORT, SUN),
    box = shadowBox(fit),
    ball = (x: number, y: number, z: number, radius = 3) => ({
      center: { x, y, z },
      radius,
    });

  it('keeps casters whose shadow can reach the visible ground', () => {
    const { center, direction, half } = fit;
    expect(inShadowBox(box, ball(center.x, center.y, center.z))).toBe(true);
    const up = 60;
    expect(
      inShadowBox(
        box,
        ball(
          center.x + direction.x * up,
          center.y + direction.y * up,
          center.z + direction.z * up,
        ),
      ),
    ).toBe(true);
    expect(inShadowBox(box, ball(center.x + half * 4, center.y, 0))).toBe(
      false,
    );
  });

  it('counts a caster that only touches the edge of the map', () => {
    const { x } = box,
      edge = fit.half + 2,
      { center } = fit;
    const at = ball(center.x + x.x * edge, center.y + x.y * edge, center.z);
    expect(inShadowBox(box, at)).toBe(true);
    expect(inShadowBox(box, { ...at, radius: 1 })).toBe(false);
  });
});

describe('reusing the shadow map', () => {
  const points = [
      { x: 0, y: 0, z: 0 },
      { x: 80, y: 50, z: 40 },
    ],
    key = shadowFitKey(fitShadow(points, SUN));
  const frame = (
    cache: ReturnType<typeof createShadowCache>,
    fit: string,
    casters: number[],
  ) => {
    cache.casters().push(...casters);
    return cache.stale(fit);
  };

  it('draws once and then only after a change', () => {
    const cache = createShadowCache();
    expect(frame(cache, key, [1, 1, 2, 1])).toBe(true);
    expect(frame(cache, key, [1, 1, 2, 1])).toBe(false);
    expect(frame(cache, key, [1, 1, 2, 1])).toBe(false);
  });

  it('redraws when a caster moved, appeared or left', () => {
    const cache = createShadowCache();
    frame(cache, key, [1, 1, 2, 1]);
    expect(frame(cache, key, [1, 1, 2, 2])).toBe(true);
    expect(frame(cache, key, [1, 1, 2, 2, 3, 1])).toBe(true);
    expect(frame(cache, key, [1, 1])).toBe(true);
    expect(frame(cache, key, [1, 1])).toBe(false);
  });

  it('redraws when the sun or the fitted volume changed', () => {
    const cache = createShadowCache(),
      later = shadowFitKey(fitShadow(points, [-0.5, -0.4, 0.76, 1])),
      wider = shadowFitKey(fitShadow([...points, { x: 900, y: 0, z: 0 }], SUN));
    frame(cache, key, [1, 1]);
    expect(frame(cache, later, [1, 1])).toBe(true);
    expect(frame(cache, wider, [1, 1])).toBe(true);
    expect(frame(cache, wider, [1, 1])).toBe(false);
  });

  it('starts over after the night', () => {
    const cache = createShadowCache();
    frame(cache, key, [1, 1]);
    cache.forget();
    expect(frame(cache, key, [1, 1])).toBe(true);
  });
});

it('keeps shadows entering the camera from outside and skips rays going past it', () => {
  const view = new Frustum().setFromProjectionMatrix(new Matrix4());
  const fit = fitShadow([{ x: 0, y: 0, z: 0 }], [1, 0, 1]);
  const casts = shadowCasterFilter(fit, view);
  const ball = (x: number, y: number, z: number, radius = 0.1) => ({
    center: { x, y, z },
    radius,
  });
  expect(casts(ball(3, 0, 3))).toBe(true);
  expect(casts(ball(3, 1.5, 3, 0.6))).toBe(true);
  expect(casts(ball(3, 2, 3))).toBe(false);
  expect(casts(ball(-3, 0, -3))).toBe(false);
  expect(casts(ball(3, 0, -1))).toBe(false);
  expect(shadowCasterFilter(fit)(ball(-3, 0, -3))).toBe(true);
});
