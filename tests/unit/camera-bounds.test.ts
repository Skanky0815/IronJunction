import { expect, it } from 'vitest';
import {
  LINE_END_HIDDEN,
  MAX_SCALE,
  cameraBounds,
  clampView,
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

function siteShare(view: { scale: number; tx: number; ty: number }, h = 800) {
  const seen = visible(view);
  const bottom = seen.top + h / view.scale;
  const overlap =
    Math.min(bottom, bounds.maxY) - Math.max(seen.top, bounds.minY);
  return overlap / Math.min(h / view.scale, bounds.maxY - bounds.minY);
}

it('begrenzt Herauszoomen und Verschieben auf den Kamerabereich', () => {
  const far = { scale: 0.05, tx: 5000, ty: -9000 };
  clampView(far, bounds, 1200, 800);
  expect(far.scale).toBeCloseTo(1200 / (bounds.maxX - bounds.minX), 12);
  expect(visible(far).left).toBeGreaterThanOrEqual(bounds.minX - 1e-9);
  expect(visible(far).right).toBeLessThanOrEqual(bounds.maxX + 1e-9);
  for (const scale of [far.scale, 1, 4])
    for (const ty of [1e7, -1e7]) {
      const view = { scale, tx: 1e7, ty };
      clampView(view, bounds, 1200, 800);
      expect(visible(view).left).toBeGreaterThanOrEqual(bounds.minX - 1e-9);
      expect(visible(view).right).toBeLessThanOrEqual(bounds.maxX + 1e-9);
      expect(siteShare(view)).toBeGreaterThanOrEqual(0.5 - 1e-9);
    }
  const max = { scale: 100, tx: 0, ty: 0 };
  clampView(max, bounds, 1200, 800);
  expect(max.scale).toBe(MAX_SCALE);
});

it('versetzt die Kamera nicht, wenn die Karte niedriger wird', () => {
  const view = { scale: 1.284, tx: -270, ty: 11.6 };
  clampView(view, bounds, 1130, 922);
  const before = { ...view };
  clampView(view, bounds, 1440, 672);
  expect(view).toEqual(before);
});

it('hält den Kamerabereich vertikal bei der Anlage', () => {
  const ys = Object.values(network.nodes).map((n) => n.point.y);
  expect(bounds.minY).toBeGreaterThan(Math.min(...ys) - 200);
  expect(bounds.maxY).toBeLessThan(Math.max(...ys) + 200);
  expect(bounds.lockX).toBe(true);
  expect(bounds.lockY).toBe(false);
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
