import { expect, it, vi } from 'vitest';
import {
  Container,
  Geometry,
  GpuProgram,
  Mesh,
  Shader,
  Texture,
} from 'pixi.js';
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
  const source =
    '@vertex fn vs_main() -> @builtin(position) vec4f { return vec4f(0); } @fragment fn fs_main() -> @location(0) vec4f { return vec4f(1); }';
  const gpuProgram = new GpuProgram({
    vertex: { source, entryPoint: 'vs_main' },
    fragment: { source, entryPoint: 'fs_main' },
  });
  const shader = new Shader({ gpuProgram, resources: {} }),
    texture = Texture.EMPTY;
  const releaseProgram = vi.spyOn(gpuProgram, 'destroy');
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
  expect(releaseShader).toHaveBeenCalledExactlyOnceWith(false);
  expect(releaseTexture).not.toHaveBeenCalled();
  expect(releaseProgram).not.toHaveBeenCalled();
  gpuProgram.destroy();
  releaseTexture.mockRestore();
});
