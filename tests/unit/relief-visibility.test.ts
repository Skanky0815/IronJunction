import { Frustum, Matrix3, Matrix4 } from 'three';
import { expect, it } from 'vitest';
import {
  Geometry,
  Mesh,
  Shader,
  UniformGroup,
} from '../../src/rendering/scene/mesh';
import { rawMeshes, type Frame } from '../../src/rendering/scene/raw';

const size = 4096 * 3;
function relief() {
  const position = new Float32Array([
    0, 0, 0, 0.1, 0, 0, 0, 0.1, 0, 4, 0, 0, 4.1, 0, 0, 4, 0.1, 0,
  ]);
  const indexBuffer = new Uint32Array(8 * size + 3);
  for (let i = 0; i < indexBuffer.length; i++) {
    const section = Math.floor(i / size);
    indexBuffer[i] = (i % 3) + ([0, 1, 8].includes(section) ? 0 : 3);
  }
  const geometry = new Geometry({
    attributes: { aPosition: { buffer: position, format: 'float32x3' } },
    indexBuffer,
  });
  const shader = Shader.from({
    gl: { vertex: '', fragment: '' },
    resources: {
      view: new UniformGroup({
        uView: { value: new Float32Array([1, 0, 0]), type: 'vec3<f32>' },
      }),
    },
  });
  const mesh = new Mesh({ geometry, shader });
  mesh.relief = true;
  return mesh;
}
it('merges adjacent visible terrain sections, keeps the final triangle and resets visibility across camera changes', () => {
  const frame: Frame = {
    projection: new Matrix3(),
    stage: new Matrix3(),
    cab: new Matrix4(),
    frustum: null,
    revision: 0,
  };
  const render = rawMeshes(frame),
    node = relief();
  const mesh = render(node)!;
  expect(Array.isArray(mesh.material)).toBe(true);
  const groups = () =>
    render(node)?.geometry.groups.map(({ start, count }) => [start, count]);
  expect(groups()).toEqual([
    [0, 2 * size],
    [8 * size, 3],
  ]);
  frame.stage.makeTranslation(-4, 0);
  expect(groups()).toEqual([[2 * size, 6 * size]]);
  frame.stage.makeTranslation(-10, 0);
  expect(render(node)).toBeNull();
  frame.frustum = new Frustum().setFromProjectionMatrix(frame.cab);
  expect(groups()).toEqual([
    [0, 2 * size],
    [8 * size, 3],
  ]);
  frame.frustum = null;
  frame.stage.makeScale(0.1, 0.1);
  expect(groups()).toEqual([[0, 8 * size + 3]]);
});
