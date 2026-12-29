import type { Railway } from '../../shared/railways';
import type { Commodity } from '../../shared/types';
import type { PlannedLine, Point } from './model';
import type { Amounts } from './templates';
import type { TownSize } from '../../shared/towns';

export type Works = [name: string, inputs: Amounts, outputs: Amounts];
export type Town = [
  name: string,
  size: TownSize,
  parent: string,
  kilometers: number,
  cell: [column: number, row: number],
  ...works: Works[],
];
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

const berlin: State = {
  name: 'Preußen · Berlin',
  railway: 'preussen',
  at: { x: 680, y: 400 },
  towns: [
    ['Berlin', 'grossstadt', '', 0, [2, 2], ['Kraftwerk', { Kohle: 150 }, {}]],
    ['Frankfurt (Oder)', 'kreisstadt', 'Rüdersdorf', 60, [4, 2]],
    [
      'Brandenburg',
      'stadt',
      'Groß Kreutz',
      15,
      [0, 2],
      [
        'Zuckerfabrik',
        { Zuckerrüben: 520, Kohle: 65 },
        { Zucker: 78, Rübenschnitzel: 130 },
      ],
    ],
    ['Eberswalde', 'stadt', 'Berlin', 45, [3, 1], machines(50)],
    ['Cottbus', 'stadt', 'Burg (Spreewald)', 20, [4, 3]],
    ['Letschin', 'dorf', 'Frankfurt (Oder)', 40, [4, 1], beets],
    ['Golzow', 'dorf', 'Brandenburg', 15, [1, 3], beets],
    ['Groß Kreutz', 'dorf', 'Berlin', 50, [1, 2]],
    ['Chorin', 'dorf', 'Eberswalde', 10, [3, 0]],
    ['Burg (Spreewald)', 'dorf', 'Berlin', 100, [3, 3]],
    ['Rüdersdorf', 'dorf', 'Berlin', 30, [3, 2]],
  ],
};

const essen: State = {
  name: 'Preußen · Ruhrgebiet',
  railway: 'preussen',
  at: { x: 170, y: 400 },
  towns: [
    ['Essen', 'provinz', '', 0, [1, 2]],
    ['Dortmund', 'kreisstadt', 'Bochum', 20, [3, 2]],
    ['Duisburg', 'stadt', 'Essen', 20, [0, 2], smelter],
    ['Gelsenkirchen', 'stadt', 'Essen', 10, [1, 1], mine(1200)],
    ['Bochum', 'stadt', 'Essen', 15, [2, 2], mine(1200)],
    ['Marl', 'dorf', 'Gelsenkirchen', 20, [2, 1], mine(1200)],
    ['Waltrop', 'dorf', 'Dortmund', 15, [3, 1], mine(1200)],
    ['Kirchhellen', 'dorf', 'Gelsenkirchen', 15, [0, 1]],
    ['Kettwig', 'dorf', 'Essen', 10, [1, 3]],
  ],
};

const koenigsberg: State = {
  name: 'Preußen · Ostpreußen',
  railway: 'preussen',
  at: { x: 1010, y: 100 },
  towns: [
    ['Königsberg', 'provinz', '', 0, [1, 1]],
    ['Insterburg', 'kreisstadt', 'Löwenhagen', 75, [3, 1]],
    ['Allenstein', 'stadt', 'Königsberg', 115, [1, 2], wheat],
    ['Tilsit', 'stadt', 'Insterburg', 55, [3, 0], wheat],
    ['Trakehnen', 'dorf', 'Insterburg', 40, [4, 1], wheat],
    ['Löwenhagen', 'dorf', 'Königsberg', 20, [2, 1], wheat],
    ['Cranz', 'dorf', 'Königsberg', 30, [1, 0]],
    ['Palmnicken', 'dorf', 'Königsberg', 50, [0, 1]],
    ['Dietrichswalde', 'dorf', 'Allenstein', 15, [0, 2]],
    ['Groß Rominten', 'dorf', 'Insterburg', 60, [4, 2]],
  ],
};

const dresden: State = {
  name: 'Sachsen',
  railway: 'sachsen',
  at: { x: 1010, y: 400 },
  towns: [
    ['Dresden', 'grossstadt', '', 0, [3, 1], machines(50)],
    [
      'Chemnitz',
      'kreisstadt',
      'Freiberg',
      40,
      [1, 2],
      machines(50),
      ['Textilfabriken', { Kohle: 60 }, { Stückgut: 300 }],
    ],
    ['Zwickau', 'kreisstadt', 'Chemnitz', 45, [0, 2], mine(1200)],
    ['Bautzen', 'stadt', 'Dresden', 55, [4, 1]],
    ['Meißen', 'stadt', 'Dresden', 25, [2, 1]],
    ['Freiberg', 'stadt', 'Dresden', 40, [2, 2]],
    [
      'Plauen',
      'stadt',
      'Zwickau',
      45,
      [0, 3],
      ['Spitzenfabriken', { Kohle: 30 }, { Stückgut: 200 }],
    ],
    [
      'Seiffen',
      'dorf',
      'Chemnitz',
      55,
      [1, 3],
      ['Spielwarenfabrik', { Kohle: 10, Weißblech: 22 }, { Stückgut: 150 }],
    ],
    ['Moritzburg', 'dorf', 'Dresden', 15, [3, 0]],
    ['Rathen', 'dorf', 'Dresden', 30, [3, 2]],
    ['Cunewalde', 'dorf', 'Bautzen', 20, [4, 2]],
    ['Großschönau', 'dorf', 'Cunewalde', 25, [4, 3]],
    ['Rechenberg', 'dorf', 'Freiberg', 35, [2, 3]],
  ],
};

const muenchen: State = {
  name: 'Bayern',
  railway: 'bayern',
  at: { x: 970, y: 700 },
  towns: [
    ['München', 'grossstadt', '', 0, [3, 3], brewery(105)],
    ['Nürnberg', 'provinz', 'Solnhofen', 75, [1, 1], brewery(45)],
    ['Augsburg', 'kreisstadt', 'München', 60, [2, 3]],
    ['Würzburg', 'kreisstadt', 'Randersacker', 10, [0, 0]],
    ['Bamberg', 'stadt', 'Nürnberg', 60, [1, 0], brewery(45)],
    ['Regensburg', 'stadt', 'Ergolding', 55, [4, 0]],
    ['Ingolstadt', 'stadt', 'Wolnzach', 25, [3, 1]],
    ['Landshut', 'stadt', 'Ismaning', 60, [4, 2]],
    [
      'Rosenheim',
      'stadt',
      'Aying',
      35,
      [4, 4],
      ['Fassfabrik', { Schnittholz: 32 }, { 'Leere Fässer': 26 }],
    ],
    ['Wolnzach', 'dorf', 'München', 55, [3, 2]],
    ['Solnhofen', 'dorf', 'Ingolstadt', 50, [2, 1]],
    ['Prien', 'dorf', 'Rosenheim', 25, [5, 4]],
    ['Ruhpolding', 'dorf', 'Prien', 40, [5, 3]],
    ['Aying', 'dorf', 'München', 30, [3, 4]],
    ['Ismaning', 'dorf', 'München', 15, [4, 3]],
    ['Ergolding', 'dorf', 'Landshut', 5, [4, 1]],
    ['Wackersdorf', 'dorf', 'Regensburg', 50, [5, 0]],
    ['Oberammergau', 'dorf', 'München', 95, [2, 4]],
    ['Randersacker', 'dorf', 'Nürnberg', 95, [0, 1]],
  ],
};

const stuttgart: State = {
  name: 'Württemberg',
  railway: 'wuerttemberg',
  at: { x: 680, y: 700 },
  towns: [
    ['Stuttgart', 'provinz', '', 0, [1, 1]],
    [
      'Ulm',
      'kreisstadt',
      'Göppingen',
      50,
      [3, 1],
      ['Kalkofen', { Kalkstein: 400, Kohle: 80 }, { 'Gebrannter Kalk': 220 }],
    ],
    ['Heilbronn', 'stadt', 'Stuttgart', 50, [1, 0]],
    ['Reutlingen', 'stadt', 'Stuttgart', 55, [1, 2]],
    ['Göppingen', 'stadt', 'Stuttgart', 40, [2, 1]],
    ['Ravensburg', 'stadt', 'Baienfurt', 5, [4, 2]],
    [
      'Kochendorf',
      'dorf',
      'Heilbronn',
      10,
      [0, 0],
      ['Saline', {}, { Salz: 72 }],
    ],
    [
      'Gerhausen',
      'dorf',
      'Ulm',
      15,
      [2, 2],
      ['Kalksteinbruch', {}, { Kalkstein: 320 }],
    ],
    [
      'Dotternhausen',
      'dorf',
      'Reutlingen',
      50,
      [0, 2],
      ['Kalksteinbruch', {}, { Kalkstein: 200 }],
    ],
    ['Beutelsbach', 'dorf', 'Stuttgart', 20, [2, 0]],
    ['Baienfurt', 'dorf', 'Ulm', 80, [3, 2]],
    ['Rechberghausen', 'dorf', 'Göppingen', 5, [3, 0]],
  ],
};

const karlsruhe: State = {
  name: 'Baden',
  railway: 'baden',
  at: { x: 390, y: 700 },
  towns: [
    ['Karlsruhe', 'provinz', '', 0, [1, 0]],
    ['Freiburg', 'kreisstadt', 'Offenburg', 65, [1, 2], sawmill],
    ['Offenburg', 'stadt', 'Karlsruhe', 75, [1, 1], sawmill],
    ['Pforzheim', 'stadt', 'Karlsruhe', 30, [2, 0]],
    ['Konstanz', 'stadt', 'Allensbach', 10, [4, 2]],
    ['Forbach', 'dorf', 'Karlsruhe', 50, [2, 1], forest],
    ['Hinterzarten', 'dorf', 'Freiburg', 25, [2, 3], forest],
    ['Schluchsee', 'dorf', 'Hinterzarten', 20, [3, 3], forest],
    ['Gutach', 'dorf', 'Offenburg', 40, [2, 2]],
    ['Allensbach', 'dorf', 'Gutach', 125, [3, 2]],
  ],
};

const strassburg: State = {
  name: 'Elsaß-Lothringen',
  railway: 'elsass',
  at: { x: 100, y: 700 },
  towns: [
    ['Straßburg', 'provinz', '', 0, [4, 2]],
    ['Metz', 'kreisstadt', 'Mommenheim', 130, [2, 1]],
    ['Mülhausen', 'stadt', 'Kolmar', 45, [3, 3]],
    ['Kolmar', 'stadt', 'Straßburg', 65, [4, 3]],
    ['Diedenhofen', 'stadt', 'Metz', 30, [2, 0], smelter],
    ['Algringen', 'dorf', 'Hayingen', 5, [0, 0], ore],
    ['Hayingen', 'dorf', 'Diedenhofen', 10, [1, 0], ore],
    ['Kleinrosseln', 'dorf', 'Metz', 65, [3, 1], mine(300)],
    ['Mommenheim', 'dorf', 'Straßburg', 25, [3, 2]],
  ],
};

const schwerin: State = {
  name: 'Mecklenburg',
  railway: 'mecklenburg',
  at: { x: 680, y: 100 },
  towns: [
    ['Schwerin', 'kreisstadt', '', 0, [1, 2]],
    [
      'Rostock',
      'stadt',
      'Kavelstorf',
      15,
      [2, 0],
      ['Konservenfabrik', { Seefisch: 33, Weißblech: 7 }, { Konserven: 40 }],
    ],
    [
      'Wismar',
      'stadt',
      'Lübstorf',
      20,
      [1, 0],
      ['Fischereihafen', {}, { Seefisch: 45 }],
    ],
    [
      'Warnemünde',
      'dorf',
      'Rostock',
      15,
      [3, 0],
      ['Fischereihafen', {}, { Seefisch: 90 }],
    ],
    ['Kavelstorf', 'dorf', 'Schwerin', 75, [2, 1]],
    ['Boltenhagen', 'dorf', 'Wismar', 25, [0, 0]],
    ['Banzkow', 'dorf', 'Schwerin', 15, [2, 2]],
    ['Lübstorf', 'dorf', 'Schwerin', 15, [1, 1]],
  ],
};

const oldenburg: State = {
  name: 'Oldenburg',
  railway: 'oldenburg',
  at: { x: 340, y: 100 },
  towns: [
    [
      'Oldenburg',
      'kreisstadt',
      '',
      0,
      [1, 1],
      [
        'Viehhaltung',
        { Getreidesäcke: 120, Rübenschnitzel: 130 },
        { Vieh: 300 },
      ],
      ['Hafenbekohlung', { Kohle: 150 }, {}],
      ['Hafenexport', { Maschinen: 75 }, {}],
    ],
  ],
};

export const STATES: readonly State[] = [
  karlsruhe,
  muenchen,
  berlin,
  essen,
  koenigsberg,
  dresden,
  stuttgart,
  strassburg,
  schwerin,
  oldenburg,
];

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

export const STATE_LINES: readonly PlannedLine[] = [
  line('Marl', 'Oldenburg', 190),
  line('Dortmund', 'Brandenburg', 410),
  line('Kettwig', 'Karlsruhe', 340),
  line('Duisburg', 'Diedenhofen', 330),
  line('Oldenburg', 'Schwerin', 250),
  line('Oldenburg', 'Brandenburg', 360),
  line('Banzkow', 'Berlin', 200),
  line('Frankfurt (Oder)', 'Dietrichswalde', 480),
  line('Cottbus', 'Moritzburg', 95),
  line('Plauen', 'Bamberg', 160),
  line('Offenburg', 'Straßburg', 25),
  line('Pforzheim', 'Stuttgart', 50),
  line('Ulm', 'Augsburg', 85),
];
