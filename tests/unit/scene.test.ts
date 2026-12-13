import { Box3, Matrix3, Vector3 } from 'three';
import { expect, it } from 'vitest';
import { Container } from '../../src/rendering/scene';
import { intersectsRelief } from '../../src/rendering/scene/relief';

it('keeps terrain projected into the viewport by its height', () => {
  const box = new Box3(new Vector3(2, 0, 0), new Vector3(3, 1, 2));
  const transform = new Matrix3();
  expect(intersectsRelief(box, transform, [1, 0, 0])).toBe(false);
  expect(intersectsRelief(box, transform, [1, 0, 1])).toBe(true);
  box.max.z = 0.2;
  expect(intersectsRelief(box, transform, [1, 0, 1])).toBe(false);
  transform.set(0, -1, 0, 1, 0, -1, 0, 0, 1);
  expect(intersectsRelief(box, transform, [1, 0, 0])).toBe(true);
});

it('inherits tint and opacity from the current parent', () => {
  const layer = new Container();
  layer.alpha = 0.5;
  layer.tint = 0xff8040;
  const item = layer.addChild(new Container());
  item.alpha = 0.5;
  item.tint = 0x80ff00;
  expect(item.worldTint).toBe(0x808000);
  expect(item.worldAlpha).toBe(0.25);
  new Container().addChild(item);
  expect(layer.children).toHaveLength(0);
  expect(item.worldTint).toBe(item.tint);
  expect(item.worldAlpha).toBe(item.alpha);
});
