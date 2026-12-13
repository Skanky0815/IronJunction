import { Container, Graphics } from '../../src/rendering/scene';
import { expect, it } from 'vitest';
import { ModelLayer } from '../../src/rendering/model-layer';
import { gpuScope, gpuTarget } from '../../src/rendering/gpu/gpu-routing';

it('mounts the GPU model directly without a blank graphics object', () => {
  const layer = new ModelLayer();
  const model = gpuScope(() => gpuTarget(layer, {}))!;
  layer.clear();
  expect(layer).toBeInstanceOf(Container);
  expect(layer).not.toBeInstanceOf(Graphics);
  expect(layer.children).toHaveLength(1);
  expect(layer.children[0]).toBe(model.root);
  expect(gpuScope(() => gpuTarget(layer, {}))).toBe(model);
  layer.destroy({ children: true });
  expect(model.root.destroyed).toBe(true);
});

it('keeps the flat drawing behind attached parts across repaints', () => {
  const layer = new ModelLayer();
  const part = layer.addChild(new Container());
  const ink = layer.ink.rect(0, 0, 4, 2).fill(0xffffff);
  layer.clear();
  expect(layer.ink).toBe(ink);
  expect(layer.children[0]).toBe(ink);
  expect(layer.children[1]).toBe(part);
  expect(ink.children).toHaveLength(0);
  layer.destroy({ children: true });
});
