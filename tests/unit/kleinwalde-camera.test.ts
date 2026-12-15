import { expect, it } from 'vitest';
import { kleinwalde } from '../../src/simulation/kleinwalde';
import { sample } from '../../src/simulation/geometry';
import {
  cameraBounds,
  clampView,
  MAX_SCALE,
} from '../../src/rendering/camera-bounds';
import { centerOn, toWorld } from '../../src/rendering/camera-transform';

const { network } = kleinwalde();
const size = { clientWidth: 1200, clientHeight: 800 };

it.each([0, Math.PI / 3, Math.PI])(
  'begrenzt die Dorfansicht bei Drehung %s',
  (rotation) => {
    const view = { scale: 0.1, rotation, squash: 0.5, tx: 0, ty: 0 };
    Object.assign(view, centerOn(view, { x: 270, y: 900 }, size));
    clampView(view, cameraBounds(network), 1200, 1600);
    const center = toWorld(view, { x: 600, y: 400 });
    expect(center.x).toBeCloseTo(270);
    expect(center.y).toBeCloseTo(51);
    expect(view.scale).toBeCloseTo(2000 / 230);
  },
);

it('behält den Nahblick auf die Zufahrt bei', () => {
  const target = sample(network.edges.line.geometry, 520);
  const view = { scale: MAX_SCALE, rotation: 1, squash: 1, tx: 0, ty: 0 };
  Object.assign(view, centerOn(view, target, size));
  clampView(view, cameraBounds(network), 1200, 800);
  const center = toWorld(view, { x: 600, y: 400 });
  expect(center.x).toBeCloseTo(target.x);
  expect(center.y).toBeCloseTo(target.y);
  expect(view.scale).toBe(MAX_SCALE);
});
