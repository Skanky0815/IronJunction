import { cardHeight, COLUMN, ROW_GAP, rowsAt } from './map-geometry';
import type { Point, Site } from './model';
import { stationId, type State } from './states';

const LEFT = 100;
const TOP = 20;
const EMPTY_ROW = 55;

export function layoutOf({ towns }: State, sites: Site[]) {
  const heights: number[] = [];
  for (const [name, , , , [, row]] of towns) {
    const height = cardHeight(rowsAt(sites, stationId(name), 1));
    heights[row] = Math.max(heights[row] ?? 0, height);
  }
  const middle = (row: number) =>
    Array.from(heights.slice(0, row), (h) => (h ?? EMPTY_ROW) + ROW_GAP).reduce(
      (sum, h) => sum + h,
      TOP + heights[row] / 2,
    );
  const places: Record<string, Point> = {};
  for (const [name, , , , [column, row]] of towns)
    places[stationId(name)] = {
      x: LEFT + column * COLUMN,
      y: Math.round(middle(row)),
    };
  return places;
}
