import type {
  IndustryConfig,
  RecipeConfig,
} from '../../simulation/industry-config';
import { flow, store, HOUR } from '../industry-kit';
function hourly(
  name: string,
  inputs: RecipeConfig['inputs'],
  outputs: RecipeConfig['outputs'],
): RecipeConfig {
  return { name, inputs, outputs, duration: HOUR };
}

export const KLEINWALDE_INDUSTRIES: IndustryConfig[] = [
  {
    id: 'kwLogs',
    report: 'logs',
    workGangs: 1,
    name: 'Holzplatz',
    external: false,
    siding: 'loading',
    contact: 'hannes-brink',
    loadingSide: 1,
    stores: [store('Rundholz', 'output', [24, 12, 0, 24])],
    recipes: [hourly('Holzrücken', [], [flow('Rundholz', 2)])],
    hours: [[6, 16]],
    loading: [[6, 16]],
    secondsPerTonne: { Rundholz: 90 },
  },
  {
    id: 'kwCoal',
    report: 'coal',
    name: 'Ladestraße',
    external: false,
    siding: 'kwCoal',
    contact: 'fritz-kroll',
    loadingSide: 1,
    stores: [store('Kohle', 'input', [20, 0, 5, 10])],
    recipes: [hourly('Kohle ausliefern', [flow('Kohle', 1)], [])],
    hours: [[7, 15]],
    loading: [[7, 15]],
    secondsPerTonne: { Kohle: 90 },
    unloadGangs: 1,
  },
  {
    id: 'kwRamp',
    report: 'ramp',
    name: 'Laderampe',
    external: false,
    siding: 'kwRamp',
    contact: 'ida-lenz',
    loadingSide: 1,
    stores: [
      store('Stückgut', 'input', [20, 0, 5, 8]),
      store('Bier', 'output', [30, 0, 0, 0]),
      store('Kartoffeln', 'output', [20, 8, 0, 20]),
      store('Getreidesäcke', 'output', [20, 8, 0, 20]),
    ],
    recipes: [
      hourly('Stückgut verteilen', [flow('Stückgut', 1)], []),
      hourly('Kartoffeln sortieren', [], [flow('Kartoffeln', 1)]),
      hourly('Getreide absacken', [], [flow('Getreidesäcke', 1)]),
    ],
    hours: [[6, 18]],
    loading: [[6, 18]],
    secondsPerTonne: { Stückgut: 90, Kartoffeln: 75, Getreidesäcke: 60 },
    workGangs: 2,
  },
];
