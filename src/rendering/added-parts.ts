import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { libraryShapes } from './part-library';
import type { AddedPart, AddedSource, Shape } from './asset-params';

export function addedPartShapes(source: AddedSource): Shape[] {
  if (source.kind === 'box')
    return [
      box(0, 0, 0, source.size.x, source.size.y, source.size.z, source.color),
    ];
  if (source.kind === 'cylinder') {
    const { x, y, z } = source.size;
    return [
      tube(
        point(0, y / 2, z / 2),
        point(x, y / 2, z / 2),
        Math.min(y, z) / 2,
        source.color,
      ),
    ];
  }
  if (source.kind === 'link') return libraryShapes(source.ref);
  return source.shapes;
}

export const addedPartId = (parent: string, id: string) =>
  `${parent}:added:${id}`;

export function addedParts(parent: string, added: AddedPart[]): Part[] {
  return added.map((a) => ({
    id: addedPartId(parent, a.id),
    parent,
    origin: a.origin,
    shapes: addedPartShapes(a.source),
  }));
}
