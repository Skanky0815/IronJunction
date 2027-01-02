import { PLACES } from '../regions/falkenried/places';
import type { Hours, IndustryConfig } from '../../simulation/industry-config';
import {
  flow,
  store,
  HOUR,
  ALL_DAY,
  LINDENAU,
  depotIndustry,
} from '../industry-kit';
import { townRecipes, townSupply } from '../town-supply';
export const FALKENRIED_SUPPLY = townSupply('stadt', {
  Kohle: 30,
  Ziegel: 15,
  Kartoffeln: 6,
  Seefisch: 6,
  Stückgut: 12,
  Expressgut: 2,
});
const TOWN_HOURS: Hours = [[7, 19]];
const LINDENAU_JUNCTION: IndustryConfig = {
  ...LINDENAU,
  openDemand: true,
  stores: [
    ...LINDENAU.stores,
    store('Schnittholz', 'input', [20, 0, 0, 0]),
    store('Ziegel', 'output', [90, 45, 0, 0]),
    store('Kartoffeln', 'output', [40, 20, 0, 0]),
  ],
  recipes: [
    ...LINDENAU.recipes,
    {
      name: 'Kohlenzufuhr',
      inputs: [],
      outputs: [flow('Kohle', 2.5)],
      duration: HOUR,
    },
    {
      name: 'Ziegelei',
      inputs: [],
      outputs: [flow('Ziegel', 1)],
      duration: HOUR,
    },
    {
      name: 'Kartoffelaufkommen',
      inputs: [],
      outputs: [flow('Kartoffeln', 0.5)],
      duration: HOUR,
    },
  ],
};
export const INDUSTRIES: IndustryConfig[] = [
  {
    id: 'saw',
    recipient: 'fürs Sägewerk',
    existingLoads: { Schnittholz: { g: 12, gml: 14, gmlcab: 14 } },
    reportShiftStart: true,
    name: 'Sägewerk',
    external: false,
    siding: 'saw',
    contact: 'willi-boettcher',
    loadingSide: -1,
    tracks: {
      saw: {
        name: 'Schnittholzgleis',
        side: -1,
        goods: ['Schnittholz', 'Stückgut'],
      },
      sawLogs: { name: 'Rundholzgleis', side: 1, goods: ['Rundholz'] },
    },
    stores: [
      store('Rundholz', 'input', [80, 20, 30, 70]),
      store('Stückgut', 'input', [30, 4, 6, 24]),
      store('Schnittholz', 'output', [30, 8, 0, 12]),
    ],
    recipes: [
      {
        name: 'Sägen',
        inputs: [flow('Rundholz', 2)],
        outputs: [flow('Schnittholz', 1.5)],
        duration: HOUR,
      },
      {
        name: 'Betriebsbedarf',
        inputs: [flow('Stückgut', 0.5)],
        outputs: [],
        duration: HOUR,
      },
    ],
    hours: [[6, 18]],
    loading: [[9, 16]],
    unloadGangs: 2,
  },
  {
    id: 'mine',
    recipient: 'fürs Schotterwerk',
    name: 'Schotterwerk',
    external: false,
    siding: 'mine',
    contact: 'emil-kroll',
    loadingFacility: {
      operations: ['load'],
      requiresLocomotive: true,
      handling: 'quarry',
    },
    stores: [store('Schotter', 'output', [120, 45, 0, 40])],
    recipes: [
      {
        name: 'Brechen',
        inputs: [],
        outputs: [flow('Schotter', 9.5)],
        duration: HOUR,
      },
    ],
    hours: [
      [6, 14],
      [14, 22],
    ],
    loading: [[10, 17]],
  },
  {
    id: 'goodsShed',
    recipient: 'für den Güterschuppen',
    name: 'Güterschuppen',
    external: false,
    siding: 'goodsShed',
    contact: 'paul-ebert',
    loadingSide: 1,
    stores: [
      store('Stückgut', 'input', [40, 8, 10, 30]),
      store('Expressgut', 'input', [12, 0, 0, 0]),
      store('Post', 'input', [10, 4, 3, 8]),
      store('Bier', 'input', [30, 0, 0, 0]),
      store('Seefisch', 'input', [20, 0, 5, 15]),
      store('Kartoffeln', 'input', [20, 8, 5, 17]),
    ],
    recipes: [
      ...townRecipes(FALKENRIED_SUPPLY, TOWN_HOURS, [
        'Stückgut',
        'Expressgut',
        'Seefisch',
        'Kartoffeln',
      ]),
      {
        name: 'Postzustellung',
        inputs: [flow('Post', 0.5)],
        outputs: [],
        duration: HOUR,
      },
    ],
    hours: TOWN_HOURS,
    loading: [
      [9, 12],
      [14, 17],
    ],
    secondsPerTonne: { Kartoffeln: 75 },
    unloadGangs: 2,
  },
  {
    id: 'freeRamp',
    recipient: 'für die Freiladerampe',
    name: 'Freiladerampe',
    external: false,
    siding: 'freeRamp',
    contact: 'frieda-noack',
    report: 'loading',
    loadingSide: -1,
    tracks: {
      townCoal: { name: 'Ladestraße', side: -1, goods: ['Kohle'] },
      freeRamp: { name: 'Rampe', side: -1, goods: ['Ziegel'] },
    },
    stores: [
      store('Kohle', 'input', [60, 30, 30, 58]),
      store('Ziegel', 'input', [45, 20, 16, 30]),
    ],
    recipes: townRecipes(FALKENRIED_SUPPLY, TOWN_HOURS, ['Kohle', 'Ziegel']),
    hours: TOWN_HOURS,
    loading: [[9, 17]],
    secondsPerTonne: { Kohle: 90 },
    unloadGangs: 1,
  },
  LINDENAU_JUNCTION,
  {
    id: 'westhafen',
    contact: PLACES.westhafen.dispatcher,
    name: 'Westhafen',
    external: true,
    siding: null,
    stores: [
      store('Schnittholz', 'input', [120, 40, 30, 90]),
      store('Schotter', 'input', [150, 60, 40, 110]),
      store('Bier', 'output', [30, 0, 0, 0]),
      store('Seefisch', 'output', [60, 30, 0, 0]),
    ],
    recipes: [
      {
        name: 'Holzumschlag',
        inputs: [flow('Schnittholz', 1.5)],
        outputs: [],
        duration: HOUR,
      },
      {
        name: 'Fischanlandung',
        inputs: [],
        outputs: [flow('Seefisch', 1)],
        duration: HOUR,
      },
      {
        name: 'Hafenbau',
        inputs: [flow('Schotter', 2)],
        outputs: [],
        duration: HOUR,
      },
    ],
    hours: ALL_DAY,
    loading: [[10, 16]],
  },
  depotIndustry(8),
];
