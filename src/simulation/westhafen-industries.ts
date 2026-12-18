import type { Commodity, Network } from '../shared/types';
import type { IndustryConfig, StoreConfig } from './industries';

export const HARBOUR_SITES = ['k1', 'f1', 'f2', 'k2', 'l1', 'g4'] as const;
type HarbourSite = (typeof HARBOUR_SITES)[number];

export function harbourNetwork(n: Network) {
  return n.stations?.[0]?.id === 'westhafen';
}

function supply(commodity: Commodity, initial: number): StoreConfig {
  return {
    commodity,
    role: 'output',
    capacity: initial * 3,
    initial,
    minimum: 0,
    target: 0,
  };
}

function source(
  siding: HarbourSite,
  name: string,
  loadingSide: 1 | -1,
  commodity: Commodity,
  batch: string,
  tonnes: number,
  rate: number,
): IndustryConfig {
  return {
    id: siding,
    siding,
    name,
    external: false,
    loadingSide,
    stores: [supply(commodity, tonnes)],
    recipes: [
      {
        name: batch,
        inputs: [],
        outputs: [{ commodity, amount: rate }],
        duration: 3600,
      },
    ],
    hours: [[6, 18]],
    loading: [[6, 20]],
    workGangs: { k1: 4, f1: 5, f2: 6, k2: 8, l1: 6, g4: 8 }[siding],
    secondsPerTonne: { [commodity]: commodity === 'Kohle' ? 25 : 60 },
  };
}

function demand(commodity: Commodity, target: number): StoreConfig {
  return {
    commodity,
    role: 'input',
    capacity: target * 2,
    initial: 0,
    minimum: 5,
    target,
  };
}

const deliveries = [
  demand('Seefisch', 15),
  demand('Schnittholz', 14),
  demand('Kartoffeln', 12),
  demand('Kohle', 30),
  demand('Stückgut', 10),
];

export const FALKENRIED: IndustryConfig = {
  id: 'falkenried',
  name: 'Falkenried',
  external: true,
  siding: null,
  stores: [demand('Kohle', 30)],
  recipes: [
    {
      name: 'Kohle verteilen',
      inputs: [{ commodity: 'Kohle', amount: 10 }],
      outputs: [],
      duration: 3600,
    },
  ],
  hours: [[0, 24]],
  loading: [[0, 24]],
};

export const WESTHAFEN_INDUSTRIES: IndustryConfig[] = [
  source('k1', 'Fischschuppen · K1', -1, 'Seefisch', 'Fischanlandung', 15, 2),
  source('f1', 'Holzlager · F1', 1, 'Schnittholz', 'Bretter stapeln', 14, 2),
  source(
    'f2',
    'Lebensmittelschuppen · F2',
    -1,
    'Kartoffeln',
    'Kartoffeln sortieren',
    12,
    2,
  ),
  source(
    'k2',
    'Kohleverladung · K2/K3',
    1,
    'Kohle',
    'Bansen auffüllen',
    60,
    10,
  ),
  source('l1', 'Frachtkai · L1', 1, 'Stückgut', 'Schiff löschen', 10, 1),
  {
    id: 'g4',
    siding: 'g4',
    name: 'Ladehof · G4',
    external: false,
    loadingSide: 1,
    stores: deliveries,
    recipes: deliveries.map(({ commodity, target }) => ({
      name: commodity + ' ausliefern',
      inputs: [{ commodity, amount: Math.ceil(target / 8) }],
      outputs: [],
      duration: 3600,
    })),
    hours: [[6, 20]],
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
