import type { Need } from './needs';

export type TownSize =
  'grossstadt' | 'provinz' | 'kreisstadt' | 'stadt' | 'dorf';
export type Town = {
  name: string;
  residents: string;
  needs: Record<Need, number>;
};

function town(
  name: string,
  residents: string,
  [Lebensmittel, Brennstoff, Baustoffe, Konsumgüter]: number[],
): Town {
  const needs = { Lebensmittel, Brennstoff, Baustoffe, Konsumgüter };
  return { name, residents, needs };
}

export const TOWNS: Record<TownSize, Town> = {
  grossstadt: town(
    'Großstadt',
    '500.000 bis 1 Mio. Einwohner',
    [120, 240, 60, 56],
  ),
  provinz: town(
    'Provinzhauptstadt',
    '100.000 bis 500.000 Einwohner',
    [84, 150, 45, 42],
  ),
  kreisstadt: town(
    'Kreisstadt',
    '20.000 bis 100.000 Einwohner',
    [48, 90, 30, 28],
  ),
  stadt: town('Stadt', '5.000 bis 20.000 Einwohner', [12, 30, 15, 14]),
  dorf: town('Dorf', 'bis 5.000 Einwohner', [3, 5, 3, 2]),
};
export const TOWN_SIZES = Object.keys(TOWNS) as TownSize[];
