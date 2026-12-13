import { describe, expect, it } from 'vitest';
import {
  Container,
  Graphics,
  Sprite,
  Texture,
  TextureSource,
} from '../../src/rendering/scene';
import { clearLabLayers } from '../../src/review/asset-lab-cleanup';

describe('test track graphics cleanup', () => {
  it('releases old graphics contexts on every redraw and preserves shared artwork', () => {
    const layers = Array.from({ length: 4 }, () => new Container());
    const texture = new Texture({
      source: new TextureSource({ width: 8, height: 8 }),
    });
    for (let frame = 0; frame < 100; frame++) {
      const contexts = layers.map((layer) => {
        const group = new Container();
        const graphic = new Graphics().rect(0, 0, 1, 1).fill({ texture });
        group.addChild(graphic, new Sprite(texture));
        layer.addChild(group);
        return graphic.context;
      });
      clearLabLayers(layers);
      expect(contexts.every((context) => context.destroyed)).toBe(true);
      expect(layers.every((layer) => layer.children.length === 0)).toBe(true);
      expect(texture.destroyed).toBe(false);
      expect(texture.source.destroyed).toBe(false);
    }
    layers.forEach((layer) => layer.destroy());
    texture.destroy(true);
  });
});
