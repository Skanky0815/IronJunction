import { describe, expect, it } from 'vitest';
import { toScreenAt, toWorld } from '../../src/rendering/camera-transform';
import {
  DEPTH_RANGE,
  HIDDEN_PROJECTION,
  projectionRows,
  projectPoint,
  viewSlant,
} from '../../src/rendering/three/three-projection';
import { MODEL_VERTEX } from '../../src/rendering/gpu/gpu-shader';
import { WORLD_DEPTH_GLSL } from '../../src/rendering/gpu/gpu-depth';

const size = { clientWidth: 1440, clientHeight: 900 };
const views = [
  { scale: 2.9, tx: 200, ty: -1500, rotation: Math.PI / 4, elevation: 1.07 },
  { scale: 48, tx: -20000, ty: 9000, rotation: -2.2, elevation: 0.7 },
  { scale: 12, tx: 30, ty: 40, rotation: 0, elevation: 1.3 },
  { scale: 7, tx: -900, ty: 300, rotation: 3.1, elevation: Math.PI / 2 },
].map((view) => ({ ...view, squash: Math.sin(view.elevation) / 0.9 }));
const points = [
  { x: 0, y: 0, z: 0 },
  { x: 602, y: 308, z: 0 },
  { x: 530.5, y: 285.25, z: 14.2 },
  { x: -1100, y: 362, z: 38 },
  { x: 1810, y: 540, z: -0.03 },
];

function directDepth(
  view: (typeof views)[number],
  p: { x: number; y: number; z: number },
) {
  const s = Math.sin(view.rotation),
    c = Math.cos(view.rotation),
    k = viewSlant(view),
    origin = toWorld(view, { x: 0, y: 0 }),
    depth = (p.x * s + p.y * c) * k + p.z,
    originDepth = (origin.x * s + origin.y * c) * k;
  return -(depth - originDepth) / DEPTH_RANGE;
}

describe('Three.js projection of the map camera', () => {
  it('puts every world point on the pixel the map camera gives it', () => {
    for (const view of views)
      for (const p of points) {
        const screen = toScreenAt(view, p),
          ndc = projectPoint(projectionRows(view, size), p);
        expect(((ndc.x + 1) / 2) * size.clientWidth).toBeCloseTo(screen.x, 6);
        expect(((1 - ndc.y) / 2) * size.clientHeight).toBeCloseTo(screen.y, 6);
      }
  });

  it('writes the depth of the direct model shader', () => {
    expect(WORLD_DEPTH_GLSL).toContain(`/ ${DEPTH_RANGE.toFixed(1)}`);
    expect(MODEL_VERTEX).toContain(
      'float depth = (w.x * uView.x + w.y * uView.y) * uView.z + z',
    );
    for (const view of views)
      for (const p of points)
        expect(projectPoint(projectionRows(view, size), p).z).toBeCloseTo(
          directDepth(view, p),
          9,
        );
  });

  it('keeps the map inside the depth range at every zoom', () => {
    for (const view of views)
      for (const p of points)
        expect(
          Math.abs(projectPoint(projectionRows(view, size), p).z),
        ).toBeLessThan(1);
  });

  it('moves everything out of sight for the shadow-only pass', () => {
    for (const p of points)
      expect(projectPoint(HIDDEN_PROJECTION, p).x).toBeGreaterThan(1);
  });
});
