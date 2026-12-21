import { expect, it } from 'vitest';
import {
  Frustum,
  InstancedBufferGeometry,
  InstancedBufferAttribute,
  Matrix4,
  Matrix3,
} from 'three';
import { Geometry } from '../../src/rendering/scene/mesh';
import {
  cabSites,
  cabVegetation,
  vegetationView,
} from '../../src/rendering/gpu/cab-vegetation';

function fixture() {
  const sites = new Float32Array([300, 0, 1, 1.5, 0, -1, -320, 0, 1]);
  const source = new Geometry({
    attributes: {
      aCorner: {
        buffer: new Float32Array([-1, -2, 1, -2, 1, 0, -1, 0]),
        format: 'float32x2',
      },
    },
  });
  cabSites.set(source, sites);
  const mesh = new InstancedBufferGeometry(),
    attr = new InstancedBufferAttribute(sites, 3);
  mesh.setAttribute('aSite', attr);
  return { source, mesh, attr, sites };
}
it('keeps trees reaching into the view, reuses the upload and restores the map', () => {
  const { source, mesh, attr, sites } = fixture();
  const select = cabVegetation(source, mesh)!;
  const view = new Frustum().setFromProjectionMatrix(new Matrix4());
  select(view, 1);
  expect(mesh.instanceCount).toBe(1);
  expect(Array.from(attr.array.slice(0, 3))).toEqual([1.5, 0, -1]);
  const version = attr.version;
  select(view, 2);
  expect(attr.version).toBe(version);
  select(
    view.setFromProjectionMatrix(new Matrix4().makeTranslation(-300, 0, 0)),
    3,
  );
  expect(attr.getX(0)).toBe(300);
  select(null, 4);
  expect(mesh.instanceCount).toBe(3);
  expect(attr.array).toBe(sites);
});

it('reselects map cells after panning, changing cameras and zooming out', () => {
  const { source, mesh, attr } = fixture();
  const frame = {
    projection: new Matrix3(),
    stage: new Matrix3(),
    frustum: null as Frustum | null,
    revision: 1,
  };
  const update = vegetationView(
    source,
    mesh,
    frame,
    new Matrix3(),
    new Float32Array([1]),
  )!;
  update();
  expect(mesh.instanceCount).toBe(1);
  expect(attr.getX(0)).toBe(1.5);
  frame.stage.makeTranslation(-300, 0);
  update();
  expect(attr.getX(0)).toBe(300);
  frame.frustum = new Frustum().setFromProjectionMatrix(new Matrix4());
  update();
  expect(attr.getX(0)).toBe(1.5);
  frame.frustum = null;
  update();
  expect(attr.getX(0)).toBe(300);
  frame.projection.makeScale(0.001, 0.001);
  update();
  expect(mesh.instanceCount).toBe(3);
});
