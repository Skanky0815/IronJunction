import { batchSize, sections, visibleGroups } from '../terrain/relief-sections';
import { Box3, BufferAttribute, Matrix3, type BufferGeometry } from 'three';
import type { Mesh } from './mesh';
import type { Frame } from './raw';

export function intersectsRelief(
  box: Box3,
  transform: Matrix3,
  view: ArrayLike<number>,
) {
  const { min, max } = box,
    e = transform.elements;
  const x = (max.x + min.x) / 2,
    y = (max.y + min.y) / 2,
    z = (max.z + min.z) / 2;
  const dx = (max.x - min.x) / 2,
    dy = (max.y - min.y) / 2,
    dz = (max.z - min.z) / 2;
  for (let i = 0; i < 2; i++) {
    const a = e[i],
      b = e[3 + i],
      c = -(a * view[0] + b * view[1]) * view[2];
    const radius = Math.abs(a) * dx + Math.abs(b) * dy + Math.abs(c) * dz;
    if (Math.abs(a * x + b * y + c * z + e[6 + i]) > 1.00001 + radius)
      return false;
  }
  return true;
}
export function reliefVisibility(
  node: Mesh,
  frame: Frame,
  local: Matrix3,
  view: Float32Array,
  geometry: BufferGeometry,
) {
  if (!node.relief) return null;
  const transform = new Matrix3();
  const visible = (box: Box3) =>
    frame.frustum
      ? frame.frustum.intersectsBox(box)
      : intersectsRelief(box, transform, view);
  const grouped = geometry.index!.count >= 8 * batchSize;
  const parts = grouped ? sections(geometry, 'aPosition') : [];
  const bounds = grouped
    ? null
    : new Box3().setFromBufferAttribute(
        new BufferAttribute(node.geometry.getBuffer('aPosition').data, 3),
      );
  const update = () => {
    if (!frame.frustum)
      transform.multiplyMatrices(frame.projection, frame.stage).multiply(local);
    return bounds ? visible(bounds) : visibleGroups(geometry, parts, visible);
  };
  return { grouped, update };
}
