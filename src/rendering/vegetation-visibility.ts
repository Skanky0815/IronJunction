import { Sprite } from 'pixi.js';
import type { Container } from 'pixi.js';
import type { VegetationBox } from './vegetation-space';
import { overlapsVegetation } from './vegetation-space';

type Site = { x: number; y: number; scale: number };
type SiteGrid<T extends Site = Site> = {
  cells: Map<number, T[]>;
  reach: number;
};
const CELL = 64,
  SPAN = 1 << 15,
  REACH = 12;
const registered = new WeakMap<Container, SiteGrid>();
const cellKey = (column: number, row: number) =>
  (column + SPAN) * 2 * SPAN + row + SPAN;

export function siteGrid<T extends Site>(sites: T[]): SiteGrid<T> {
  const cells = new Map<number, T[]>();
  let reach = 0;
  for (const site of sites) {
    const key = cellKey(Math.floor(site.x / CELL), Math.floor(site.y / CELL)),
      cell = cells.get(key);
    if (cell) cell.push(site);
    else cells.set(key, [site]);
    reach = Math.max(reach, REACH * site.scale);
  }
  return { cells, reach };
}

export function registerVegetationSites(layer: Container, sites: Site[]) {
  registered.set(layer, siteGrid(sites));
}

function countCell(sites: Site[], viewport: VegetationBox) {
  let count = 0;
  for (const s of sites) {
    const reach = REACH * s.scale;
    if (
      s.x - reach <= viewport.right &&
      s.x + reach >= viewport.left &&
      s.y - reach <= viewport.bottom &&
      s.y + reach >= viewport.top
    )
      count++;
  }
  return count;
}

export function countSites(
  { cells, reach }: SiteGrid,
  viewport: VegetationBox,
) {
  const from = Math.floor((viewport.left - reach) / CELL),
    to = Math.floor((viewport.right + reach) / CELL),
    low = Math.floor((viewport.top - reach) / CELL),
    high = Math.floor((viewport.bottom + reach) / CELL);
  let count = 0;
  for (let column = from; column <= to; column++)
    for (let row = low; row <= high; row++) {
      const cell = cells.get(cellKey(column, row));
      if (!cell) continue;
      const inside =
        column * CELL >= viewport.left &&
        (column + 1) * CELL <= viewport.right &&
        row * CELL >= viewport.top &&
        (row + 1) * CELL <= viewport.bottom;
      count += inside ? cell.length : countCell(cell, viewport);
    }
  return count;
}

export function updateVegetationVisibility(
  layer: Container,
  viewport: VegetationBox,
) {
  const grid = registered.get(layer);
  if (grid) return countSites(grid, viewport);
  let visible = 0;
  for (const child of layer.children) {
    if (!(child instanceof Sprite)) continue;
    const reach = Math.max(
      child.texture.width * Math.abs(child.scale.x),
      child.texture.height * Math.abs(child.scale.y),
    );
    child.visible = overlapsVegetation(
      {
        left: child.x - reach,
        top: child.y - reach,
        right: child.x + reach,
        bottom: child.y + reach,
      },
      viewport,
    );
    if (child.visible) visible++;
  }
  return visible;
}

export function sitesNear<T extends Site>(
  { cells, reach }: SiteGrid<T>,
  viewport: VegetationBox,
) {
  const found: T[] = [];
  for (
    let column = Math.floor((viewport.left - reach) / CELL);
    column <= Math.floor((viewport.right + reach) / CELL);
    column++
  )
    for (
      let row = Math.floor((viewport.top - reach) / CELL);
      row <= Math.floor((viewport.bottom + reach) / CELL);
      row++
    )
      found.push(...(cells.get(cellKey(column, row)) ?? []));
  return found;
}
