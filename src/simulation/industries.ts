import { loadingSiding } from './loading-siding';
export { loadingSiding };
import { FALKENRIED, WESTHAFEN_INDUSTRIES } from './westhafen-industries';
import type { Commodity, IndustryId, LoadingSite } from '../shared/types';

export type Hours = [number, number][];
export type StoreConfig = {
  commodity: Commodity;
  role: 'input' | 'output';
  capacity: number;
  initial: number;
  minimum: number;
  target: number;
};
export type RecipeConfig = {
  name: string;
  inputs: { commodity: Commodity; amount: number }[];
  outputs: { commodity: Commodity; amount: number }[];
  duration: number;
};
export type IndustryConfig = {
  id: IndustryId;
  name: string;
  external: boolean;
  siding: LoadingSite | null;
  loadingSide?: -1 | 1;
  tracks?: Partial<
    Record<LoadingSite, { name: string; side: -1 | 1; goods: Commodity[] }>
  >;
  loadingFacility?: {
    operations: ('load' | 'unload')[];
    requiresLocomotive: boolean;
    handling: 'zone' | 'quarry';
  };
  stores: StoreConfig[];
  recipes: RecipeConfig[];
  secondsPerTonne?: Partial<Record<Commodity, number>>;
  hours: Hours;
  loading: Hours;
  unloadGangs?: number;
  workGangs?: number;
};
export type IndustryRole = 'Produzent' | 'Verarbeiter' | 'Verbraucher';

export const COMMODITIES: Commodity[] = [
  'Rundholz',
  'Schnittholz',
  'Schotter',
  'Stückgut',
  'Expressgut',
  'Post',
  'Bier',
  'Seefisch',
  'Kohle',
];
export const COAL_STORE_CAPACITY = 20;
export const MIN_LOT = 5;
export const HOUR = 3600;
const ALL_DAY: Hours = [[0, 24]];

const store = (
  commodity: Commodity,
  role: StoreConfig['role'],
  [capacity, initial, minimum, target]: number[],
): StoreConfig => ({ commodity, role, capacity, initial, minimum, target });

const flow = (commodity: Commodity, amount: number) => ({ commodity, amount });

export const INDUSTRIES: IndustryConfig[] = [
  {
    id: 'saw',
    name: 'Sägewerk',
    external: false,
    siding: 'saw',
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
    name: 'Schotterwerk',
    external: false,
    siding: 'mine',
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
        outputs: [flow('Schotter', 8)],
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
    name: 'Güterschuppen',
    external: false,
    siding: 'goodsShed',
    loadingSide: 1,
    stores: [
      store('Stückgut', 'input', [40, 8, 10, 30]),
      store('Expressgut', 'input', [12, 0, 0, 0]),
      store('Post', 'input', [10, 4, 3, 8]),
      store('Bier', 'input', [30, 0, 0, 0]),
      store('Seefisch', 'input', [20, 0, 5, 15]),
    ],
    recipes: [
      {
        name: 'Ortsversorgung',
        inputs: [flow('Stückgut', 1)],
        outputs: [],
        duration: HOUR,
      },
      {
        name: 'Expressgutausgabe',
        inputs: [flow('Expressgut', 1)],
        outputs: [],
        duration: HOUR,
      },
      {
        name: 'Fischverkauf',
        inputs: [flow('Seefisch', 1)],
        outputs: [],
        duration: HOUR,
      },
      {
        name: 'Postzustellung',
        inputs: [flow('Post', 0.5)],
        outputs: [],
        duration: HOUR,
      },
    ],
    hours: [[7, 19]],
    loading: [
      [9, 12],
      [14, 17],
    ],
    unloadGangs: 1,
  },
  {
    id: 'lindenau',
    name: 'Lindenau',
    external: true,
    siding: null,
    stores: [
      store('Kohle', 'output', [300, 120, 0, 0]),
      store('Rundholz', 'output', [300, 120, 0, 0]),
      store('Stückgut', 'output', [100, 40, 0, 0]),
      store('Expressgut', 'output', [20, 6, 0, 0]),
      store('Post', 'output', [40, 12, 0, 0]),
      store('Bier', 'input', [30, 0, 0, 0]),
      store('Schotter', 'input', [200, 40, 60, 160]),
    ],
    recipes: [
      {
        name: 'Holzeinschlag',
        inputs: [],
        outputs: [flow('Rundholz', 6)],
        duration: HOUR,
      },
      {
        name: 'Stückgutaufkommen',
        inputs: [],
        outputs: [flow('Stückgut', 2)],
        duration: HOUR,
      },
      {
        name: 'Expressgutaufkommen',
        inputs: [],
        outputs: [flow('Expressgut', 0.5)],
        duration: HOUR,
      },
      {
        name: 'Postaufkommen',
        inputs: [],
        outputs: [flow('Post', 1)],
        duration: HOUR,
      },
      {
        name: 'Bahnbau',
        inputs: [flow('Schotter', 3)],
        outputs: [],
        duration: HOUR,
      },
    ],
    hours: ALL_DAY,
    loading: [[9, 17]],
  },
  {
    id: 'westhafen',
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
  {
    id: 'bw',
    name: 'Bw · Bekohlung',
    external: false,
    siding: 'coal',
    loadingSide: 1,
    stores: [store('Kohle', 'input', [COAL_STORE_CAPACITY, 8, 10, 18])],
    recipes: [],
    hours: ALL_DAY,
    loading: [[10, 15]],
    unloadGangs: 1,
  },
];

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
    workGangs: 1,
    name: 'Holzplatz',
    external: false,
    siding: 'loading',
    loadingSide: 1,
    stores: [store('Rundholz', 'output', [24, 12, 0, 0])],
    recipes: [hourly('Holzrücken', [], [flow('Rundholz', 2)])],
    hours: [[6, 16]],
    loading: [[6, 16]],
    secondsPerTonne: { Rundholz: 90 },
  },
  {
    id: 'kwCoal',
    name: 'Ladestraße',
    external: false,
    siding: 'kwCoal',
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
    name: 'Laderampe',
    external: false,
    siding: 'kwRamp',
    loadingSide: 1,
    stores: [
      store('Stückgut', 'input', [20, 0, 5, 8]),
      store('Bier', 'output', [30, 0, 0, 0]),
      store('Kartoffeln', 'output', [20, 8, 0, 0]),
      store('Getreidesäcke', 'output', [20, 8, 0, 0]),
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
export const ALL_INDUSTRIES = [
  ...INDUSTRIES,
  ...KLEINWALDE_INDUSTRIES,
  ...WESTHAFEN_INDUSTRIES,
  FALKENRIED,
];

export function industry(id: IndustryId) {
  return ALL_INDUSTRIES.find((i) => i.id === id)!;
}

export function storeConfig(id: IndustryId, commodity: Commodity) {
  return industry(id).stores.find((x) => x.commodity === commodity) ?? null;
}

export function siteIndustry(site: LoadingSite) {
  const id = loadingSiding(site);
  return ALL_INDUSTRIES.find((i) => i.siding === id || !!i.tracks?.[site])!;
}

export function industrySite(id: IndustryId, commodity: Commodity) {
  const config = industry(id),
    tracks = Object.entries(config.tracks ?? {}) as [
      LoadingSite,
      { goods: Commodity[] },
    ][];
  return (
    tracks.find(([, track]) => track.goods.includes(commodity))?.[0] ??
    config.siding
  );
}

export function siteSide(site: LoadingSite) {
  if (site === 'k3') return -1;
  const config = siteIndustry(site);
  return config?.tracks?.[site]?.side ?? config?.loadingSide ?? 0;
}

export function siteLabel(site: LoadingSite) {
  const config = siteIndustry(site),
    track = config.tracks?.[site];
  return track ? `${config.name} · ${track.name}` : config.name;
}

export function openAt(hours: Hours, time: number) {
  const hour = (((time % 86400) + 86400) % 86400) / HOUR;
  return hours.some(([from, to]) => hour >= from && hour < to);
}

export function neighbourWait(id: string, time: number) {
  const site = INDUSTRIES.find((i) => i.external && i.id === id);
  if (!site || openAt(site.loading, time)) return null;
  return `Verladung in ${site.name} nur ${hoursLabel(site.loading)} Uhr.`;
}

export function industryRoles(config: IndustryConfig): IndustryRole[] {
  const roles = config.recipes.map((r): IndustryRole =>
    !r.inputs.length
      ? 'Produzent'
      : r.outputs.length
        ? 'Verarbeiter'
        : 'Verbraucher',
  );
  return [...new Set(roles)];
}

export function hoursLabel(hours: Hours) {
  const pad = (h: number) => `${String(h).padStart(2, '0')}:00`;
  return hours.map(([from, to]) => `${pad(from)}–${pad(to)}`).join(', ');
}
