import { Box3, Vector3, type BufferGeometry } from 'three';

export const batchSize = 4096 * 3;
type Section = { bounds: Box3; start: number; count: number };

export function sections(
  geometry: BufferGeometry,
  attribute: string,
  lift = 0,
) {
  const position = geometry.getAttribute(attribute).array;
  const index = geometry.index!.array;
  const result: Section[] = [];
  const point = new Vector3();
  for (let start = 0; start < index.length; start += batchSize) {
    const bounds = new Box3();
    const end = Math.min(start + batchSize, index.length);
    for (let i = start; i < end; i++)
      bounds.expandByPoint(point.fromArray(position, 3 * index[i]));
    bounds.min.z += lift;
    bounds.max.z += lift;
    result.push({ bounds, start, count: end - start });
  }
  return result;
}

export function visibleGroups(
  geometry: BufferGeometry,
  parts: Section[],
  visible: (box: Box3) => boolean,
) {
  geometry.clearGroups();
  let start = 0,
    count = 0;
  for (const part of parts) {
    if (visible(part.bounds)) {
      if (!count) start = part.start;
      count += part.count;
    } else if (count) {
      geometry.addGroup(start, count, 0);
      count = 0;
    }
  }
  if (count) geometry.addGroup(start, count, 0);
  return geometry.groups.length > 0;
}
