import { PLACES } from '../regions/falkenried/places';
import type { CharacterId } from '../../shared/characters';
import { exchange } from '../network/exchange';
import type { Commodity } from '../../shared/types';
import type { Hours, IndustryConfig } from '../../simulation/industry-config';
import { ALL_DAY, depotIndustry, store } from '../industry-kit';
import { townRecipes, townSupply } from '../town-supply';
import { FALKENRIED_SUPPLY } from '../falkenried/industries';

export const HARBOUR_PEOPLE = {
  k1: 'grete-aalbers',
  f1: 'hein-timm',
  f2: 'lotte-wiese',
  k2: 'bruno-fast',
  l1: 'johann-bahr',
  g4: 'minna-seidel',
} as const satisfies Record<string, CharacterId>;

export const HARBOUR_SITES = ['k1', 'f1', 'f2', 'k2', 'l1', 'g4'] as const;
type HarbourSite = (typeof HARBOUR_SITES)[number];

export const WESTHAFEN_SUPPLY = townSupply('kreisstadt', {
  Seefisch: 18,
  Kartoffeln: 30,
  Kohle: 90,
  Schnittholz: 30,
  Stückgut: 28,
});
const TOWN_HOURS: Hours = [[6, 20]];

function batchRecipe(name: string, commodity: Commodity, amount: number) {
  return { name, inputs: [], outputs: [{ commodity, amount }], duration: 3600 };
}
function source(
  siding: HarbourSite,
  name: string,
  loadingSide: 1 | -1,
  commodity: Commodity,
  batch: string,
  [capacity, initial, rate]: number[],
): IndustryConfig {
  return {
    id: siding,
    contact: HARBOUR_PEOPLE[siding],
    report: 'loading',
    produceBeforeStart: siding === 'k1',
    siding,
    name,
    external: false,
    loadingSide,
    stores: [store(commodity, 'output', [capacity, initial, 0, 0])],
    recipes: [batchRecipe(batch, commodity, rate)],
    hours: [[6, 18]],
    loading: [[6, 20]],
    workGangs: { k1: 4, f1: 5, f2: 6, k2: 8, l1: 6, g4: 8 }[siding],
    secondsPerTonne: { [commodity]: commodity === 'Kohle' ? 25 : 60 },
  };
}

const deliveries = [
  store('Seefisch', 'input', [40, 7, 8, 22]),
  store('Schnittholz', 'input', [60, 12, 15, 42]),
  store('Kartoffeln', 'input', [60, 12, 15, 45]),
  store('Kohle', 'input', [180, 40, 45, 135]),
  store('Stückgut', 'input', [50, 10, 12, 40]),
];

export const FALKENRIED: IndustryConfig = {
  id: exchange.destination,
  collectionTrack: exchange.pickup,
  name: 'Falkenried',
  contact: PLACES.falkenried.dispatcher,
  external: true,
  siding: null,
  stores: [
    store('Kohle', 'input', [60, 0, 5, 30]),
    store('Seefisch', 'input', [20, 15, 5, 15]),
  ],
  recipes: townRecipes(FALKENRIED_SUPPLY, ALL_DAY, ['Kohle', 'Seefisch']),
  hours: ALL_DAY,
  loading: ALL_DAY,
};

export const CITY: IndustryConfig = {
  id: 'grossstadt',
  name: 'Großstadt',
  external: true,
  openDemand: true,
  siding: null,
  stores: deliveries.map(({ commodity }) =>
    store(commodity, 'input', [20, 0, 0, 0]),
  ),
  recipes: [],
  hours: ALL_DAY,
  loading: ALL_DAY,
};

export const WESTHAFEN_INDUSTRIES: IndustryConfig[] = [
  source(
    'k1',
    'Fischschuppen · K1',
    -1,
    'Seefisch',
    'Fischanlandung',
    [90, 15, 7.5],
  ),
  source(
    'f1',
    'Holzlager · F1',
    1,
    'Schnittholz',
    'Bretter stapeln',
    [60, 14, 3],
  ),
  source(
    'f2',
    'Lebensmittelschuppen · F2',
    -1,
    'Kartoffeln',
    'Kartoffeln sortieren',
    [60, 12, 3],
  ),
  source(
    'k2',
    'Kohleverladung · K2/K3',
    1,
    'Kohle',
    'Bansen auffüllen',
    [270, 135, 12.5],
  ),
  source('l1', 'Frachtkai · L1', 1, 'Stückgut', 'Schiff löschen', [60, 10, 3]),
  {
    id: 'g4',
    report: 'receiving',
    siding: 'g4',
    contact: HARBOUR_PEOPLE.g4,
    name: 'Ladehof · G4',
    external: false,
    loadingSide: 1,
    stores: deliveries,
    recipes: townRecipes(
      WESTHAFEN_SUPPLY,
      TOWN_HOURS,
      deliveries.map((d) => d.commodity),
    ),
    hours: TOWN_HOURS,
    loading: [[6, 20]],
    unloadGangs: 8,
    secondsPerTonne: {
      Seefisch: 60,
      Schnittholz: 60,
      Kartoffeln: 60,
      Kohle: 40,
      Stückgut: 60,
    },
  },
];

export const westhafenSites: IndustryConfig[] = [
  ...WESTHAFEN_INDUSTRIES,
  depotIndustry(8),
  FALKENRIED,
  CITY,
];
