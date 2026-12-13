import { expect, it, vi } from 'vitest';
import {
  Container,
  Geometry,
  Mesh,
  Shader,
  Texture,
} from '../../src/rendering/scene';
import { releaseHrmzResources } from '../../src/rendering/hrmz-resources';
it('releases owned geometry buffers and shared shader once while retaining material textures', () => {
  const geometry = new Geometry({
    attributes: {
      aPosition: {
        buffer: new Float32Array([0, 0, 1, 1]),
        format: 'float32x2',
      },
    },
  });
  const shader = new Shader({
      gl: { vertex: '', fragment: '' },
      resources: {},
    }),
    texture = Texture.EMPTY;
  const releaseGeometry = vi.spyOn(geometry, 'destroy');
  const releaseShader = vi.spyOn(shader, 'destroy');
  const releaseTexture = vi.spyOn(texture, 'destroy');
  const object = new Container(),
    layer = new Container();
  layer.addChild(
    new Mesh({ geometry, shader, texture }),
    new Mesh({ geometry, shader, texture }),
  );
  object.addChild(layer);
  releaseHrmzResources(object);
  object.destroy({ children: true });
  expect(releaseGeometry).toHaveBeenCalledExactlyOnceWith(true);
  expect(releaseShader).toHaveBeenCalledExactlyOnceWith();
  expect(releaseTexture).not.toHaveBeenCalled();
  releaseTexture.mockRestore();
});
