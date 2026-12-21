import type { TownRow } from '../levels/scenery';
import { townSite } from './town-house-placement';
import { townOptions, townKey } from './town-house-layout';
function shop(shops: string[], index: number) {
  return shops.length ? shops[index % shops.length] : undefined;
}
function rowMiddle(
  x: number,
  front: number,
  index: number,
  back: boolean,
  shops: string[],
) {
  const dir = back ? -1 : 1;
  return Array.from({ length: 4 }, (_, i) => {
    const site = townSite(
      x + dir * (-16.6 + i * 10),
      front - dir * 4.2,
      back ? Math.PI : 0,
      'row',
      (i + index * 3) % 10,
      i === 2 ? shop(shops, index + 3) : undefined,
    );
    return {
      ...site,
      key: townKey({ ...townOptions(site.key), windows: 'narrow' }),
    };
  });
}
function rowCorner(x: number, front: number, back: boolean) {
  const dir = back ? -1 : 1;
  return (
    dx: number,
    depth: number,
    angle: number,
    seed: number,
    label?: string,
  ) =>
    townSite(
      x + dir * dx,
      front - dir * depth,
      angle + (back ? Math.PI : 0),
      'corner',
      seed % 12,
      label,
    );
}
export function townRow(
  x: number,
  front: number,
  index: number,
  back = false,
  shops: string[] = [],
) {
  const corner = rowCorner(x, front, back);
  return [
    corner(
      -25.8,
      5.8,
      Math.PI / 2,
      index + 2,
      back && index % 2 === 1 ? shop(shops, index + 5) : undefined,
    ),
    ...rowMiddle(x, front, index, back, shops),
    corner(
      24.2,
      4.2,
      0,
      index,
      !back && index % 2 === 0 ? shop(shops, index) : undefined,
    ),
  ];
}

export function townRowSites(rows: TownRow[], shops: string[]) {
  return rows.flatMap(({ x, y, index, back }) =>
    townRow(x, y, index, back, shops),
  );
}
