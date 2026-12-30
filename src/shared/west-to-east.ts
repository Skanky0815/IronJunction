import type { Point } from './types';

export function sortWestToEast<T>(items: T[], point: (item: T) => Point) {
  return items
    .map((item) => ({ item, x: Math.round(point(item).x), y: point(item).y }))
    .sort((a, b) => a.x - b.x || a.y - b.y)
    .map(({ item }) => item);
}
