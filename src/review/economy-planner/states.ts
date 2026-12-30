import type { Railway } from '../../shared/railways';
import type { Commodity } from '../../shared/types';
import type { PlannedLine, Point } from './model';
import type { Amounts } from './templates';
import {
  realmNetwork,
  type RealmRegion,
  type RealmTown,
} from '../../levels/network/realm';

export type Works = [name: string, inputs: Amounts, outputs: Amounts];
export type Town = [...town: RealmTown, ...works: Works[]];
export type State = {
  name: string;
  railway: Railway;
  at: Point;
  towns: [Town, ...Town[]];
};

const mine = (coal: number): Works => [
  coal >= 1200 ? 'Großzeche' : 'Kohlezeche',
  { Rundholz: coal / 40 },
  { Kohle: coal },
];
const smelter: Works = [
  'Hütten- und Walzwerk',
  { Eisenerz: 300, Kohle: 300, Kalkstein: 60 },
  { Stahlprofile: 75, Schienen: 30, Weißblech: 15 },
];
const machines = (steel: number): Works => [
  'Maschinenfabrik',
  { Stahlprofile: steel },
  { Maschinen: steel / 2 },
];
const wheat: Works = ['Weizenanbau', {}, { Getreidesäcke: 204 }];
const beets: Works = ['Rübenanbau (Kampagne)', {}, { Zuckerrüben: 260 }];
const brewery = (beer: number): Works => [
  'Brauerei',
  {
    Getreidesäcke: (beer * 4) / 15,
    Kohle: beer / 5,
    'Leere Fässer': (beer * 2) / 15,
  },
  { Bier: beer },
];
const forest: Works = ['Forst Schwarzwald', {}, { Rundholz: 228 }];
const sawmill: Works = ['Sägewerk', { Rundholz: 254 }, { Schnittholz: 190.5 }];
const ore: Works = ['Minettegrube', {}, { Eisenerz: 300 }];

const WORKS: Record<string, Works[]> = {
  Berlin: [['Kraftwerk', { Kohle: 150 }, {}]],
  Brandenburg: [
    [
      'Zuckerfabrik',
      { Zuckerrüben: 520, Kohle: 65 },
      { Zucker: 78, Rübenschnitzel: 130 },
    ],
  ],
  Eberswalde: [machines(50)],
  Letschin: [beets],
  Golzow: [beets],
  Duisburg: [smelter],
  Gelsenkirchen: [mine(1200)],
  Bochum: [mine(1200)],
  Marl: [mine(1200)],
  Waltrop: [mine(1200)],
  Allenstein: [wheat],
  Tilsit: [wheat],
  Trakehnen: [wheat],
  Löwenhagen: [wheat],
  Dresden: [machines(50)],
  Chemnitz: [
    machines(50),
    ['Textilfabriken', { Kohle: 60 }, { Stückgut: 300 }],
  ],
  Zwickau: [mine(1200)],
  Plauen: [['Spitzenfabriken', { Kohle: 30 }, { Stückgut: 200 }]],
  Seiffen: [
    ['Spielwarenfabrik', { Kohle: 10, Weißblech: 22 }, { Stückgut: 150 }],
  ],
  München: [brewery(105)],
  Nürnberg: [brewery(45)],
  Bamberg: [brewery(45)],
  Rosenheim: [['Fassfabrik', { Schnittholz: 32 }, { 'Leere Fässer': 26 }]],
  Ulm: [
    ['Kalkofen', { Kalkstein: 400, Kohle: 80 }, { 'Gebrannter Kalk': 220 }],
  ],
  Kochendorf: [['Saline', {}, { Salz: 72 }]],
  Gerhausen: [['Kalksteinbruch', {}, { Kalkstein: 320 }]],
  Dotternhausen: [['Kalksteinbruch', {}, { Kalkstein: 200 }]],
  Freiburg: [sawmill],
  Offenburg: [sawmill],
  Forbach: [forest],
  Hinterzarten: [forest],
  Schluchsee: [forest],
  Diedenhofen: [smelter],
  Algringen: [ore],
  Hayingen: [ore],
  Kleinrosseln: [mine(300)],
  Rostock: [
    ['Konservenfabrik', { Seefisch: 33, Weißblech: 7 }, { Konserven: 40 }],
  ],
  Wismar: [['Fischereihafen', {}, { Seefisch: 45 }]],
  Warnemünde: [['Fischereihafen', {}, { Seefisch: 90 }]],
  Oldenburg: [
    ['Viehhaltung', { Getreidesäcke: 120, Rübenschnitzel: 130 }, { Vieh: 300 }],
    ['Hafenbekohlung', { Kohle: 150 }, {}],
    ['Hafenexport', { Maschinen: 75 }, {}],
  ],
};
const PLACES: Record<string, Point> = {
  berlin: { x: 680, y: 400 },
  ruhrgebiet: { x: 170, y: 400 },
  ostpreussen: { x: 1010, y: 100 },
  sachsen: { x: 1010, y: 400 },
  bayern: { x: 970, y: 700 },
  wuerttemberg: { x: 680, y: 700 },
  baden: { x: 390, y: 700 },
  elsass: { x: 100, y: 700 },
  mecklenburg: { x: 680, y: 100 },
  oldenburg: { x: 340, y: 100 },
};

function withWorks([name, ...rest]: RealmTown): Town {
  return [name, ...rest, ...(WORKS[name] ?? [])];
}

function stateOf({ id, name, railway, towns }: RealmRegion): State {
  const [capital, ...others] = towns;
  return {
    name,
    railway,
    at: PLACES[id],
    towns: [withWorks(capital), ...others.map(withWorks)],
  };
}

const realm = realmNetwork();
export const STATES: readonly State[] = realm.regions.map(stateOf);

export const FOCUS_GOODS: Commodity[] = [
  'Kohle',
  'Getreidesäcke',
  'Bier',
  'Schnittholz',
  'Seefisch',
  'Eisenerz',
];

export const stationId = (town: string) => `ort-${town}`;

export function line(a: string, b: string, kilometers: number): PlannedLine {
  return { a: stationId(a), b: stationId(b), meters: kilometers * 1000 };
}

export const STATE_LINES: readonly PlannedLine[] = realm.lines.map((l) =>
  line(...l),
);
