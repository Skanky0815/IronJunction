import { millBatch, kilnBatch } from '../../levels/network/processing';
import type { Commodity } from '../../shared/types';
import { iconOf, type GoodsId } from '../../shared/needs';
import { TOWN_SIZES, TOWNS, type TownSize } from '../../shared/towns';
import { SPARE_PARTS, type Port, type Ramp, type Site } from './model';

export type Category = 'producer' | 'processor' | 'consumer' | 'town';
export type Amounts = Partial<Record<GoodsId | typeof SPARE_PARTS, number>>;
export type Template = {
  id: string;
  name: string;
  category: Category;
  icon: Commodity;
  inputs: Amounts;
  outputs: Amounts;
  ramp?: Ramp;
  noSpareParts?: boolean;
  town?: TownSize;
};

export const CATEGORY_NAMES: Record<Category, string> = {
  producer: 'Erzeuger',
  processor: 'Verarbeiter',
  consumer: 'Endabnehmer',
  town: 'Städte und Dörfer',
};
const SPARE_PARTS_PER_DAY = 0.5;

function producer(
  id: string,
  name: string,
  outputs: Amounts,
  extra: Partial<Template> = {},
): Template {
  const icon = Object.keys(outputs)[0] as Commodity;
  return {
    id,
    name,
    category: 'producer',
    icon,
    inputs: {},
    outputs,
    ...extra,
  };
}

function processor(
  id: string,
  name: string,
  inputs: Amounts,
  outputs: Amounts,
  icon = Object.keys(outputs)[0] as Commodity,
): Template {
  return { id, name, category: 'processor', icon, inputs, outputs };
}

function consumer(
  id: string,
  name: string,
  inputs: Amounts,
  extra: Partial<Template> = {},
): Template {
  const icon = Object.keys(inputs)[0] as Commodity;
  return {
    id,
    name,
    category: 'consumer',
    icon,
    inputs,
    outputs: {},
    noSpareParts: true,
    ...extra,
  };
}

function townTemplate(size: TownSize): Template {
  const { name, needs } = TOWNS[size];
  const extra = { category: 'town', icon: 'Stückgut', town: size } as const;
  return consumer(`ort-${size}`, name, needs, extra);
}

const farm = { ramp: 'needs' } as const;
const outside = { noSpareParts: true };

export const TEMPLATES: readonly Template[] = [
  producer('forst', 'Forst · Waldverladung', { Rundholz: 72 }),
  producer('zeche', 'Kohlezeche', { Kohle: 300 }),
  producer('grosszeche', 'Großzeche', { Kohle: 1200 }),
  producer('erzgrube', 'Erzgrube', { Eisenerz: 90 }),
  producer('steinbruch', 'Steinbruch', { Kalkstein: 60, Schotter: 150 }),
  producer('tongrube', 'Tongrube', { Ton: 45 }),
  producer('saline', 'Saline', { Salz: 24 }),
  producer('fisch', 'Fischanlandung', { Seefisch: 45 }),
  producer('acker', 'Ackerbau', { Getreidesäcke: 24, Kartoffeln: 24 }, farm),
  producer('rueben', 'Rübenanbau', { Zuckerrüben: 120 }, farm),
  producer(
    'vieh',
    'Viehhaltung',
    { Vieh: 15, Rohmilch: 12 },
    {
      ...farm,
      inputs: { Getreidesäcke: 4 },
    },
  ),
  producer(
    'abfertigung',
    'Post- und Güterabfertigung',
    {
      Post: 4,
      Expressgut: 4,
      Stückgut: 10,
    },
    outside,
  ),
  producer(
    'lieferant',
    'Lieferant von außerhalb',
    {
      Petroleum: 10,
      Teer: 5,
    },
    outside,
  ),
  processor('saegewerk', 'Sägewerk', { Rundholz: 24 }, { Schnittholz: 18 }),
  processor(
    'schreinerei',
    'Schreinerei',
    { Schnittholz: 8 },
    { 'Leere Stückgutkisten': 4, 'Leere Fässer': 2 },
  ),
  processor('muehle', 'Mühle', millBatch.inputs, millBatch.outputs),
  processor(
    'brauerei',
    'Brauerei',
    { Getreidesäcke: 4, 'Leere Fässer': 2, Kohle: 3 },
    { Bier: 15 },
  ),
  processor(
    'zucker',
    'Zuckerfabrik',
    { Zuckerrüben: 40, Kohle: 5 },
    { Zucker: 6, Rübenschnitzel: 10 },
  ),
  processor(
    'molkerei',
    'Molkerei',
    { Rohmilch: 12 },
    { Trinkmilch: 8, Käse: 0.4 },
  ),
  processor('schlachthof', 'Schlachthof', { Vieh: 10 }, { Fleisch: 6 }),
  processor(
    'kalkofen',
    'Kalkofen',
    { Kalkstein: 20, Kohle: 4 },
    { 'Gebrannter Kalk': 11 },
  ),
  processor('ziegelei', 'Ziegelei', kilnBatch.inputs, kilnBatch.outputs),
  processor(
    'huettenwerk',
    'Hütten- und Walzwerk',
    { Eisenerz: 300, Kohle: 300, Kalkstein: 60 },
    { Stahlprofile: 75, Schienen: 30, Weißblech: 15 },
  ),
  processor(
    'konserven',
    'Konservenfabrik',
    { Seefisch: 10, Weißblech: 2 },
    { Konserven: 12 },
  ),
  processor(
    'maschinen',
    'Maschinenfabrik',
    { Stahlprofile: 8, 'Leere Stückgutkisten': 1 },
    { Maschinen: 4, [SPARE_PARTS]: 4 },
  ),
  consumer('bw', 'Bw · Bekohlung', { Kohle: 10 }),
  consumer('gaswerk', 'Gaswerk', { Kohle: 150 }),
  consumer('kraftwerk', 'Kraftwerk', { Kohle: 150 }),
  consumer('bekohlung', 'Hafenbekohlung', { Kohle: 30 }),
  consumer('holzhandel', 'Holzhandel', { Schnittholz: 8 }),
  consumer('bahnbau', 'Bahnbau', { Schotter: 40, Schienen: 5 }),
  consumer('baustoffe', 'Baustoffhandel', {
    Ziegel: 12,
    Dachpfannen: 3,
    'Gebrannter Kalk': 6,
  }),
  consumer('stadt', 'Städtischer Güterschuppen', {
    Stückgut: 10,
    Mehl: 5,
    Trinkmilch: 4,
    Käse: 0.4,
    Bier: 8,
    Konserven: 6,
  }),
  consumer('export', 'Hafenexport', { Konserven: 12, Maschinen: 2 }),
  consumer('viehmarkt', 'Viehmarkt', { Vieh: 5 }),
  consumer('petroleum', 'Petroleumhandel', { Petroleum: 10, Teer: 5 }),
  consumer(
    'landrampe',
    'Landrampe',
    { Maschinen: 1 },
    { ramp: 'provides', noSpareParts: false },
  ),
  ...TOWN_SIZES.map(townTemplate),
];

export function port(id: string, amount: number): Port {
  const commodity = id === SPARE_PARTS ? 'Stückgut' : iconOf(id as GoodsId);
  return { id, commodity, amount };
}

export function ports(amounts: Amounts) {
  return Object.entries(amounts).map(([id, amount]) => port(id, amount));
}

export function siteFrom(t: Template, id: string, station: string): Site {
  const spare = t.noSpareParts ? [] : [port(SPARE_PARTS, SPARE_PARTS_PER_DAY)];
  return {
    id,
    name: t.name,
    icon: t.icon,
    station,
    inputs: [...ports(t.inputs), ...spare],
    outputs: ports(t.outputs),
    ...(t.ramp ? { ramp: t.ramp } : {}),
    ...(t.town ? { town: t.town } : {}),
  };
}
