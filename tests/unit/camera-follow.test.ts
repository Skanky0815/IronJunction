import { expect, it } from 'vitest';
import { FOLLOW_ANCHOR, followStep } from '../../src/rendering/camera-follow';
import { centerOn } from '../../src/rendering/camera-transform';

const size = { width: 800, height: 600 };
const centre = (v: { scale: number; tx: number; ty: number }) => ({
  x: (size.width * FOLLOW_ANCHOR.x - v.tx) / v.scale,
  y: (size.height * FOLLOW_ANCHOR.y - v.ty) / v.scale,
});

it('zieht die Kamera weich zum Ziel, ohne den Zoom zu ändern', () => {
  const view = { scale: 2, tx: 0, ty: 0, rotation: 0 };
  const target = { x: 500, y: 300 };
  followStep(view, target, size, 0.05);
  const first = centre(view);
  expect(view.scale).toBe(2);
  expect(first.x).toBeGreaterThan(200);
  expect(first.x).toBeLessThan(500);
  for (let i = 0; i < 200; i++) followStep(view, target, size, 0.05);
  expect(centre(view).x).toBeCloseTo(500, 3);
  expect(centre(view).y).toBeCloseTo(300, 3);
});

it('folgt unabhängig von der Bildrate gleich weit', () => {
  const target = { x: 900, y: 100 };
  const coarse = { scale: 1, tx: 0, ty: 0, rotation: 0 },
    fine = { scale: 1, tx: 0, ty: 0, rotation: 0 };
  for (let i = 0; i < 10; i++) followStep(coarse, target, size, 0.1);
  for (let i = 0; i < 100; i++) followStep(fine, target, size, 0.01);
  expect(fine.tx).toBeCloseTo(coarse.tx, 6);
  expect(fine.ty).toBeCloseTo(coarse.ty, 6);
  const still = { scale: 1, tx: 5, ty: 7, rotation: 0 };
  followStep(still, target, size, 0);
  expect(still).toEqual({ scale: 1, tx: 5, ty: 7, rotation: 0 });
});

it('hält das Ziel mittig und bei zwei Dritteln der Kartenhöhe', () => {
  expect(FOLLOW_ANCHOR).toEqual({ x: 0.5, y: 2 / 3 });
  const view = { scale: 3, tx: 0, ty: 0, rotation: 0 };
  followStep(view, { x: 120, y: 80 }, size, Infinity);
  expect(view.tx + 120 * 3).toBeCloseTo(400, 6);
  expect(view.ty + 80 * 3).toBeCloseTo(400, 6);
  const free = centerOn(
    view,
    { x: 120, y: 80 },
    {
      clientWidth: 800,
      clientHeight: 600,
    },
  );
  expect(free.ty + 80 * 3).toBeCloseTo(300, 6);
});
