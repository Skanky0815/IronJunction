import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import {
  cameraBounds,
  clampToElement,
} from '../../src/rendering/camera-bounds';
import { followStep } from '../../src/rendering/camera-follow';
import {
  centerOn,
  toWorld,
  visibleWorld,
} from '../../src/rendering/camera-transform';
import { groundSquash } from '../../src/rendering/modular/assembly';
import { terrainRaster } from '../../src/rendering/terrain/map-terrain';
import { vegetationArea } from '../../src/rendering/vegetation-layout';
import {
  projectionRows,
  projectPoint,
} from '../../src/rendering/three/three-projection';
import { clampElevation } from '../../src/rendering/world-view-rotation';

const { network } = createWorld();
const bounds = cameraBounds(network);
const terrain = terrainRaster(network).bounds;

it('plants only the camera area and leaves the outer terrain clear', () => {
  expect(vegetationArea(bounds)).toEqual({
    left: bounds.minX,
    right: bounds.maxX,
    top: bounds.minY,
    bottom: bounds.maxY,
  });
});

it.each([
  [1920, 720],
  [720, 1440],
  [320, 1400],
])(
  'covers every camera corner at %i × %i through a full turn',
  (clientWidth, clientHeight) => {
    const size = { clientWidth, clientHeight };
    let margin = Infinity;
    for (const elevation of [
      clampElevation(0),
      Math.PI / 4,
      clampElevation(Math.PI),
    ])
      for (let degree = 0; degree < 360; degree++)
        for (const x of [-10000, 10000])
          for (const y of [-10000, 10000]) {
            const view = {
              scale: 0.01,
              rotation: (degree * Math.PI) / 180,
              squash: groundSquash(elevation),
              tx: 0,
              ty: 0,
            };
            Object.assign(view, centerOn(view, { x, y }, size));
            clampToElement(view, network, size);
            const box = visibleWorld(view, size);
            margin = Math.min(
              margin,
              box.left - terrain.left,
              terrain.right - box.right,
              box.top - terrain.top,
              terrain.bottom - box.bottom,
            );
          }
    expect(margin).toBeGreaterThan(0);
  },
);

it.each([bounds.minX, bounds.maxX])(
  'keeps the follower steady at the exit at %i',
  (x) => {
    const size = { clientWidth: 1200, clientHeight: 720 };
    const target = { x, y: 350 };
    const view = { tx: 0, ty: 0, scale: 4, rotation: 0 };
    const center = () => toWorld(view, { x: 600, y: 360 });
    followStep(view, target, { width: 1200, height: 720 }, Infinity);
    clampToElement(view, network, size);
    const stopped = center();
    expect(Math.abs(stopped.x - x)).toBeCloseTo(150);
    for (const rotation of [-0.00001, 0, 0.00001, 0]) {
      view.rotation = rotation;
      followStep(view, target, { width: 1200, height: 720 }, Infinity);
      clampToElement(view, network, size);
      expect(center().x).toBeCloseTo(stopped.x, 5);
      expect(center().y).toBeCloseTo(stopped.y, 5);
    }
  },
);

it('keeps rails and trees within the depth buffer in portrait view', () => {
  const size = { clientWidth: 530, clientHeight: 1210 };
  for (let degree = 12; degree <= 90; degree++) {
    const elevation = (degree * Math.PI) / 180;
    const view = {
      scale: 0.1,
      rotation: Math.PI / 2,
      elevation,
      squash: groundSquash(elevation),
      tx: 0,
      ty: 0,
    };
    clampToElement(view, network, size);
    const rows = projectionRows(view, size);
    const ground = toWorld(view, { x: 265, y: size.clientHeight });
    for (const z of [0, 20]) {
      const x = ground.x + z / Math.tan(elevation);
      const point = projectPoint(rows, { ...ground, x, z });
      expect(point.y).toBeCloseTo(-1);
      expect(Math.abs(point.z)).toBeLessThan(1);
    }
  }
});

it('keeps the sawmill and quarry accessible at the north and south edges', () => {
  const size = { clientWidth: 1200, clientHeight: 720 };
  const north = network.nodes.sawLogs.point;
  const south = network.nodes.mineSiding.point;
  expect(north.y - bounds.minY).toBeCloseTo(50);
  expect(bounds.maxY - south.y).toBeCloseTo(50);
  for (const point of [north, south]) {
    for (const rotation of [0, Math.PI / 4, Math.PI / 2, Math.PI]) {
      const view = { scale: 24, rotation, tx: 0, ty: 0 };
      Object.assign(view, centerOn(view, point, size));
      clampToElement(view, network, size);
      const center = toWorld(view, { x: 600, y: 360 });
      expect(center.y).toBeCloseTo(point.y);
      Object.assign(
        view,
        centerOn(view, { x: point.x, y: point === north ? -5000 : 5000 }, size),
      );
      clampToElement(view, network, size);
      const visible = visibleWorld(view, size);
      expect(visible.top).toBeGreaterThanOrEqual(bounds.minY - 1e-8);
      expect(visible.bottom).toBeLessThanOrEqual(bounds.maxY + 1e-8);
    }
  }
});
