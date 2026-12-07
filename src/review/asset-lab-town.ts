import { townRandomEntries } from '../rendering/town-house-random';
import {
  TOWN_CHOICES,
  TOWN_FIELDS,
  townKey,
  townOptions,
  type TownOptions,
} from '../rendering/town-house-layout';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
export const townSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'town';
export const townLabel = (o: TownOptions) =>
  TOWN_FIELDS.map(
    (k) => (TOWN_CHOICES[k] as Record<string, string>)[o[k]],
  ).join(' · ');
export function townCatalogue(): Record<string, Definition> {
  const keys = [
    ...townDefaults()
      .filter((a) => a.kind.startsWith('town:'))
      .map((a) => a.kind),
    ...['five', 'central', 'scroll'].map((roofDetail) =>
      townKey({ ...OPTIONS[0], roof: 'flat', roofDetail } as TownOptions),
    ),
  ];
  return Object.fromEntries(
    [...new Set(keys)]
      .map((key) => [key, townDefinition(key)!])
      .concat(
        townRandomEntries().map((entry) => [
          entry.key,
          {
            ...townDefinition(entry.preview)!,
            label: 'Stadthaus · Zufall · ' + entry.label,
          },
        ]),
      ),
  );
}
export function townDefinition(key: string): Definition | undefined {
  if (!validTownKey(key)) return;
  return {
    label: 'Stadthaus · ' + townLabel(townOptions(key)),
    prefix: 'SH',
    category: 'scenery',
    object: { type: 'townHouse', variant: key },
  };
}
export const validTownKey = (key: string) =>
  key.startsWith('town:') && townKey(townOptions(key)) === key;

const OPTIONS: TownOptions[] = [
  {
    doorColor: 'green',
    entrance: 'single',
    cellar: 'windows',
    use: 'home',
    roofDetail: 'none',
    tower: 'none',
    form: 'detached',
    floors: '2',
    windows: 'cross',
    bay: 'none',
    roof: 'gable',
    palette: 'cream',
    decor: 'bands',
  },
  {
    doorColor: 'green',
    entrance: 'single',
    cellar: 'windows',
    use: 'home',
    roofDetail: 'none',
    tower: 'none',
    form: 'detached',
    floors: '3',
    windows: 'arch',
    bay: 'square',
    roof: 'mansard',
    palette: 'rose',
    decor: 'ornate',
  },
  {
    doorColor: 'green',
    entrance: 'single',
    cellar: 'windows',
    use: 'home',
    roofDetail: 'none',
    tower: 'none',
    form: 'detached',
    floors: '3',
    windows: 'narrow',
    bay: 'polygon',
    roof: 'hip',
    palette: 'sage',
    decor: 'bands',
  },
  {
    doorColor: 'green',
    entrance: 'single',
    cellar: 'windows',
    use: 'home',
    roofDetail: 'none',
    tower: 'none',
    form: 'detached',
    floors: '2',
    windows: 'arch',
    bay: 'none',
    roof: 'hip',
    palette: 'brick',
    decor: 'ornate',
  },
  {
    doorColor: 'green',
    entrance: 'single',
    cellar: 'windows',
    use: 'home',
    roofDetail: 'none',
    tower: 'none',
    form: 'detached',
    floors: '3',
    windows: 'cross',
    bay: 'polygon',
    roof: 'gable',
    palette: 'cream',
    decor: 'ornate',
  },
  {
    doorColor: 'green',
    entrance: 'single',
    cellar: 'windows',
    use: 'home',
    roofDetail: 'none',
    tower: 'none',
    form: 'detached',
    floors: '2',
    windows: 'narrow',
    bay: 'square',
    roof: 'mansard',
    palette: 'sage',
    decor: 'plain',
  },
  {
    doorColor: 'green',
    entrance: 'single',
    cellar: 'windows',
    use: 'home',
    roofDetail: 'none',
    tower: 'none',
    form: 'detached',
    floors: '3',
    windows: 'cross',
    bay: 'none',
    roof: 'mansard',
    palette: 'brick',
    decor: 'bands',
  },
  {
    doorColor: 'green',
    entrance: 'single',
    cellar: 'windows',
    use: 'home',
    roofDetail: 'none',
    tower: 'none',
    form: 'detached',
    floors: '2',
    windows: 'arch',
    bay: 'polygon',
    roof: 'gable',
    palette: 'rose',
    decor: 'bands',
  },
];
export function townDefaults(): LabAsset[] {
  return OPTIONS.map((o, i) => ({
    id: 'A' + String(i + 1).padStart(2, '0'),
    kind: townKey(o),
    x: ((i % 4) - 1.5) * 17,
    y: i < 4 ? -8 : 13,
    angle: Math.PI / 10,
  })).concat(townStreetDefaults(), [
    {
      id: 'REF',
      kind: 'signal-box:standard',
      x: -27,
      y: 27,
      angle: Math.PI / 10,
    },
  ]);
}
export function townZoom() {
  const host = document.querySelector('#viewport')!;
  return Math.min((host.clientWidth - 60) / 76, (host.clientHeight - 40) / 88);
}
export function describeTown() {
  if (!townSetup()) return;
  document.querySelector('h1')!.textContent = 'Der Stadthaus-Baukasten.';
  document.querySelector('footer')!.textContent =
    'A01–A08: acht Einzelhäuser. E01: weißcremefarbenes Eckhaus. R01–R03: geschlossene Straßenzeile mit fensterlosen Brandwänden. REF: Stellwerk im gleichen Maßstab. Haus auswählen und Geschosse, Fenster, Erker, Dach, Farbe und Schmuck einzeln wechseln oder neu mischen. Baukasten für die Ortsbebauung um 1900–1920.';
}

function townStreetDefaults(): LabAsset[] {
  const base = STREET_BASE;
  return streetHouses(base);
}
const STREET_BASE: TownOptions = {
  floors: '3',
  windows: 'cross',
  bay: 'none',
  roof: 'gable',
  palette: 'ivory',
  decor: 'bands',
  doorColor: 'green',
  entrance: 'single',
  cellar: 'windows',
  use: 'home',
  roofDetail: 'none',
  tower: 'none',
  form: 'row',
};
function streetHouses(base: TownOptions): LabAsset[] {
  return [
    {
      id: 'E01',
      kind: townKey({
        ...base,
        form: 'corner',
        roof: 'mansard',
        decor: 'ornate',
      }),
      x: 25.5,
      y: 29,
      angle: Math.PI / 10,
    },
    ...[-1, 0, 1].map((i) => ({
      id: 'R0' + (i + 2),
      kind: townKey({
        ...base,
        palette: i === 0 ? 'ivory' : i < 0 ? 'rose' : 'sage',
        floors: i < 0 ? '2' : '3',
      }),
      x: i * 11.6,
      y: 49,
      angle: 0,
    })),
  ];
}
