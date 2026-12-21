import type { ExchangeYard } from '../../simulation/level-services';
export const exchangeDefaults = {
  dropDirection: 'west',
  clearance: 40,
  stops: { drop: 100, arrival: 75, neck: 60 },
  delays: { shunt: 10, test: 60, drop: 120 },
  wagons: ['dg-wagen-5', 'dg-wagen-6'],
  core: 5,
  dwell: [180, 600],
  formation: [
    { mark: 'Pwg', cargo: 'Leer', load: 0, facing: -1 },
    { mark: 'G', cargo: 'Stückgut', load: 10, brakeCab: true },
    { mark: 'Sml (Ru)', cargo: 'Schnittholz', load: 14, brakeCab: true },
    { mark: 'G', cargo: 'Getreide', load: 10, brakeCab: true },
    { mark: 'Omk', cargo: 'Leer', load: 0, brakeCab: true },
    { mark: 'Omk', cargo: 'Leer', load: 0, brakeCab: true },
  ],
} satisfies Omit<
  ExchangeYard,
  'drop' | 'arrival' | 'pickup' | 'neck' | 'destination' | 'loadLabel'
>;
export const exchange = {
  ...exchangeDefaults,
  drop: 'g5',
  arrival: 'g2',
  pickup: 'g6',
  neck: 'ga',
  destination: 'falkenried' as const,
  loadLabel: 'Kohleverladung K2/K3',
} satisfies ExchangeYard;
