import { townShopSigns } from './town-house-shop';
import { townAttic } from './town-house-attic';
import { townCornerParts } from './town-house-corner';
import { point, placeAssembly, transform } from './modular/assembly';
import type { Part } from './modular/assembly';
import { townOptions, townHeight, townWidth } from './town-house-layout';
import type { TownOptions } from './town-house-layout';
import { townFacades } from './town-house-walls';
import { townTrim } from './town-house-trim';
import { townBay } from './town-house-bay';
import { townRoof } from './town-house-roof';
export function townHouseParts(o: TownOptions): Part[] {
  return [
    {
      id: 'town',
      origin: point(),
      shapes: [],
      anchors: {
        entrance: point(0, 4.7, 0.38),
        west: point(-townWidth(o) / 2),
        east: point(townWidth(o) / 2),
        roof: point(0, 0, townHeight(o)),
        selection: point(0, 0, townHeight(o) / 2),
      },
    },
    ...townShell(o),
    ...townAttic(o),
    ...townShopSigns(o),
  ];
}
export function placedTownHouseParts(key: string, angle = 0) {
  return placeAssembly(
    { id: 'town-house', parts: townHouseParts(townOptions(key)) },
    {},
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}

function townShell(o: TownOptions) {
  return o.form === 'corner'
    ? townCornerParts(o)
    : [...townFacades(o), ...townTrim(o), ...townBay(o), ...townRoof(o)];
}
