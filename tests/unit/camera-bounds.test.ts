import { expect, it } from 'vitest';
import {
  LINE_END_HIDDEN,
  MAX_SCALE,
  cameraBounds,
  clampView,
  minimumScale,
} from '../../src/rendering/camera-bounds';
import { lineEnds } from '../../src/rendering/camera-scene';
import { createWorld } from '../../src/simulation/world';

const { network } = createWorld();
const bounds = cameraBounds(network);
const xs = Object.values(network.nodes).map((n) => n.point.x);

function visible(view: { scale: number; tx: number; ty: number }) {
  return {
    left: -view.tx / view.scale,
    right: (1200 - view.tx) / view.scale,
    top: -view.ty / view.scale,
    bottom: (800 - view.ty) / view.scale,
  };
}

it('hält beide Streckenenden mindestens 500 m außerhalb des Kamerabereichs', () => {
  expect(bounds.minX - Math.min(...xs)).toBeGreaterThanOrEqual(300);
  expect(Math.max(...xs) - bounds.maxX).toBeGreaterThanOrEqual(LINE_END_HIDDEN);
  expect(bounds.minX).toBeLessThan(network.nodes.depot.point.x);
});

it('begrenzt Herauszoomen und Verschieben auf den Kamerabereich', () => {
  const view = { scale: 0.05, tx: 5000, ty: -9000 };
  clampView(view, bounds, 1200, 800);
  expect(view.scale).toBeCloseTo(minimumScale(bounds, 1200, 800), 12);
  const seen = visible(view);
  expect(seen.left).toBeGreaterThanOrEqual(bounds.minX - 1e-9);
  expect(seen.right).toBeLessThanOrEqual(bounds.maxX + 1e-9);
  expect(seen.top).toBeGreaterThanOrEqual(bounds.minY - 1e-9);
  expect(seen.bottom).toBeLessThanOrEqual(bounds.maxY + 1e-9);
  const near = { scale: 100, tx: -1e7, ty: 1e7 };
  clampView(near, bounds, 1200, 800);
  expect(near.scale).toBe(MAX_SCALE);
  expect(visible(near).right).toBeLessThanOrEqual(bounds.maxX + 1e-9);
  expect(visible(near).top).toBeGreaterThanOrEqual(bounds.minY - 1e-9);
});

it('erkennt Streckenenden als Gleisenden ohne Prellbock', () => {
  const ends = lineEnds(network);
  expect(ends).toHaveLength(2);
  expect(ends).toContain(network.nodes.approach.point);
  expect(ends).toContain(network.nodes.eastBoundary.point);
});

it('versteckt Streckenenden auch bei einer Szene mit Strecken nach Norden und Süden', () => {
  const turned = structuredClone(network);
  for (const node of Object.values(turned.nodes))
    node.point = { x: node.point.y, y: node.point.x };
  const box = cameraBounds(turned);
  const ys = Object.values(turned.nodes).map((n) => n.point.y);
  expect(box.minY - Math.min(...ys)).toBeGreaterThanOrEqual(300);
  expect(Math.max(...ys) - box.maxY).toBeGreaterThanOrEqual(LINE_END_HIDDEN);
  for (const node of Object.values(turned.nodes))
    if (!lineEnds(turned).includes(node.point)) {
      expect(node.point.x).toBeGreaterThan(box.minX);
      expect(node.point.x).toBeLessThan(box.maxX);
      expect(node.point.y).toBeGreaterThan(box.minY);
      expect(node.point.y).toBeLessThan(box.maxY);
    }
});
