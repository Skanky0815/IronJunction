import type { Railway } from '../../shared/railways';
import type { TownSize } from '../../shared/towns';

export type RealmTown = [
  name: string,
  size: TownSize,
  parent: string,
  kilometers: number,
  cell: [column: number, row: number],
];
export type RealmRegion = {
  id: string;
  name: string;
  railway: Railway;
  at: [x: number, y: number];
  provinces?: readonly number[];
  towns: readonly [RealmTown, ...RealmTown[]];
};
export type RealmLine = [from: string, to: string, kilometers: number];
export type RealmNetwork = {
  regions: readonly RealmRegion[];
  lines: readonly RealmLine[];
};

const regions: readonly RealmRegion[] = [
  {
    id: 'baden',
    name: 'Baden',
    railway: 'baden',
    at: [88, 476],
    towns: [
      ['Karlsruhe', 'provinz', '', 0, [1, 0]],
      ['Freiburg', 'kreisstadt', 'Offenburg', 65, [1, 2]],
      ['Offenburg', 'stadt', 'Karlsruhe', 75, [1, 1]],
      ['Pforzheim', 'stadt', 'Karlsruhe', 30, [2, 0]],
      ['Konstanz', 'stadt', 'Allensbach', 10, [4, 2]],
      ['Forbach', 'dorf', 'Karlsruhe', 50, [2, 1]],
      ['Hinterzarten', 'dorf', 'Freiburg', 25, [2, 3]],
      ['Schluchsee', 'dorf', 'Hinterzarten', 20, [3, 3]],
      ['Gutach', 'dorf', 'Offenburg', 40, [2, 2]],
      ['Allensbach', 'dorf', 'Gutach', 125, [3, 2]],
    ],
  },
  {
    id: 'bayern',
    name: 'Bayern',
    railway: 'bayern',
    at: [245, 441],
    towns: [
      ['München', 'grossstadt', '', 0, [3, 3]],
      ['Nürnberg', 'provinz', 'Solnhofen', 75, [1, 1]],
      ['Augsburg', 'kreisstadt', 'München', 60, [2, 3]],
      ['Würzburg', 'kreisstadt', 'Randersacker', 10, [0, 0]],
      ['Bamberg', 'stadt', 'Nürnberg', 60, [1, 0]],
      ['Regensburg', 'stadt', 'Ergolding', 55, [4, 0]],
      ['Ingolstadt', 'stadt', 'Wolnzach', 25, [3, 1]],
      ['Landshut', 'stadt', 'Ismaning', 60, [4, 2]],
      ['Rosenheim', 'stadt', 'Aying', 35, [4, 4]],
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
  },
  {
    id: 'berlin',
    name: 'Preußen · Berlin',
    railway: 'preussen',
    at: [305, 218],
    provinces: [9, 10],
    towns: [
      ['Berlin', 'grossstadt', '', 0, [2, 2]],
      ['Frankfurt (Oder)', 'kreisstadt', 'Rüdersdorf', 60, [4, 2]],
      ['Brandenburg', 'stadt', 'Groß Kreutz', 15, [0, 2]],
      ['Eberswalde', 'stadt', 'Berlin', 45, [3, 1]],
      ['Cottbus', 'stadt', 'Burg (Spreewald)', 20, [4, 3]],
      ['Letschin', 'dorf', 'Frankfurt (Oder)', 40, [4, 1]],
      ['Golzow', 'dorf', 'Brandenburg', 15, [1, 3]],
      ['Groß Kreutz', 'dorf', 'Berlin', 50, [1, 2]],
      ['Chorin', 'dorf', 'Eberswalde', 10, [3, 0]],
      ['Burg (Spreewald)', 'dorf', 'Berlin', 100, [3, 3]],
      ['Rüdersdorf', 'dorf', 'Berlin', 30, [3, 2]],
    ],
  },
  {
    id: 'ruhrgebiet',
    name: 'Preußen · Ruhrgebiet',
    railway: 'preussen',
    at: [72, 285],
    provinces: [0, 2],
    towns: [
      ['Essen', 'provinz', '', 0, [1, 2]],
      ['Dortmund', 'kreisstadt', 'Bochum', 20, [3, 2]],
      ['Duisburg', 'stadt', 'Essen', 20, [0, 2]],
      ['Gelsenkirchen', 'stadt', 'Essen', 10, [1, 1]],
      ['Bochum', 'stadt', 'Essen', 15, [2, 2]],
      ['Marl', 'dorf', 'Gelsenkirchen', 20, [2, 1]],
      ['Waltrop', 'dorf', 'Dortmund', 15, [3, 1]],
      ['Kirchhellen', 'dorf', 'Gelsenkirchen', 15, [0, 1]],
      ['Kettwig', 'dorf', 'Essen', 10, [1, 3]],
    ],
  },
  {
    id: 'ostpreussen',
    name: 'Preußen · Ostpreußen',
    railway: 'preussen',
    at: [570, 112],
    provinces: [13],
    towns: [
      ['Königsberg', 'provinz', '', 0, [1, 1]],
      ['Insterburg', 'kreisstadt', 'Löwenhagen', 75, [3, 1]],
      ['Allenstein', 'stadt', 'Königsberg', 115, [1, 2]],
      ['Tilsit', 'stadt', 'Insterburg', 55, [3, 0]],
      ['Trakehnen', 'dorf', 'Insterburg', 40, [4, 1]],
      ['Löwenhagen', 'dorf', 'Königsberg', 20, [2, 1]],
      ['Cranz', 'dorf', 'Königsberg', 30, [1, 0]],
      ['Palmnicken', 'dorf', 'Königsberg', 50, [0, 1]],
      ['Dietrichswalde', 'dorf', 'Allenstein', 15, [0, 2]],
      ['Groß Rominten', 'dorf', 'Insterburg', 60, [4, 2]],
    ],
  },
  {
    id: 'sachsen',
    name: 'Sachsen',
    railway: 'sachsen',
    at: [318, 322],
    towns: [
      ['Dresden', 'grossstadt', '', 0, [3, 1]],
      ['Chemnitz', 'kreisstadt', 'Freiberg', 40, [1, 2]],
      ['Zwickau', 'kreisstadt', 'Chemnitz', 45, [0, 2]],
      ['Bautzen', 'stadt', 'Dresden', 55, [4, 1]],
      ['Meißen', 'stadt', 'Dresden', 25, [2, 1]],
      ['Freiberg', 'stadt', 'Dresden', 40, [2, 2]],
      ['Plauen', 'stadt', 'Zwickau', 45, [0, 3]],
      ['Seiffen', 'dorf', 'Chemnitz', 55, [1, 3]],
      ['Moritzburg', 'dorf', 'Dresden', 15, [3, 0]],
      ['Rathen', 'dorf', 'Dresden', 30, [3, 2]],
      ['Cunewalde', 'dorf', 'Bautzen', 20, [4, 2]],
      ['Großschönau', 'dorf', 'Cunewalde', 25, [4, 3]],
      ['Rechenberg', 'dorf', 'Freiberg', 35, [2, 3]],
    ],
  },
  {
    id: 'wuerttemberg',
    name: 'Württemberg',
    railway: 'wuerttemberg',
    at: [150, 432],
    towns: [
      ['Stuttgart', 'provinz', '', 0, [1, 1]],
      ['Ulm', 'kreisstadt', 'Göppingen', 50, [3, 1]],
      ['Heilbronn', 'stadt', 'Stuttgart', 50, [1, 0]],
      ['Reutlingen', 'stadt', 'Stuttgart', 55, [1, 2]],
      ['Göppingen', 'stadt', 'Stuttgart', 40, [2, 1]],
      ['Ravensburg', 'stadt', 'Baienfurt', 5, [4, 2]],
      ['Kochendorf', 'dorf', 'Heilbronn', 10, [0, 0]],
      ['Gerhausen', 'dorf', 'Ulm', 15, [2, 2]],
      ['Dotternhausen', 'dorf', 'Reutlingen', 50, [0, 2]],
      ['Beutelsbach', 'dorf', 'Stuttgart', 20, [2, 0]],
      ['Baienfurt', 'dorf', 'Ulm', 80, [3, 2]],
      ['Rechberghausen', 'dorf', 'Göppingen', 5, [3, 0]],
    ],
  },
  {
    id: 'elsass',
    name: 'Elsaß-Lothringen',
    railway: 'elsass',
    at: [0, 440],
    towns: [
      ['Straßburg', 'provinz', '', 0, [4, 2]],
      ['Metz', 'kreisstadt', 'Mommenheim', 130, [2, 1]],
      ['Mülhausen', 'stadt', 'Kolmar', 45, [3, 3]],
      ['Kolmar', 'stadt', 'Straßburg', 65, [4, 3]],
      ['Diedenhofen', 'stadt', 'Metz', 30, [2, 0]],
      ['Algringen', 'dorf', 'Hayingen', 5, [0, 0]],
      ['Hayingen', 'dorf', 'Diedenhofen', 10, [1, 0]],
      ['Kleinrosseln', 'dorf', 'Metz', 65, [3, 1]],
      ['Mommenheim', 'dorf', 'Straßburg', 25, [3, 2]],
    ],
  },
  {
    id: 'mecklenburg',
    name: 'Mecklenburg',
    railway: 'mecklenburg',
    at: [256, 156],
    towns: [
      ['Schwerin', 'kreisstadt', '', 0, [1, 2]],
      ['Rostock', 'stadt', 'Kavelstorf', 15, [2, 0]],
      ['Wismar', 'stadt', 'Lübstorf', 20, [1, 0]],
      ['Warnemünde', 'dorf', 'Rostock', 15, [3, 0]],
      ['Kavelstorf', 'dorf', 'Schwerin', 75, [2, 1]],
      ['Boltenhagen', 'dorf', 'Wismar', 25, [0, 0]],
      ['Banzkow', 'dorf', 'Schwerin', 15, [2, 2]],
      ['Lübstorf', 'dorf', 'Schwerin', 15, [1, 1]],
    ],
  },
  {
    id: 'oldenburg',
    name: 'Oldenburg',
    railway: 'oldenburg',
    at: [113, 186],
    towns: [['Oldenburg', 'kreisstadt', '', 0, [1, 1]]],
  },
];

const lines: readonly RealmLine[] = [
  ['Marl', 'Oldenburg', 190],
  ['Dortmund', 'Brandenburg', 410],
  ['Kettwig', 'Karlsruhe', 340],
  ['Duisburg', 'Diedenhofen', 330],
  ['Oldenburg', 'Schwerin', 250],
  ['Oldenburg', 'Brandenburg', 360],
  ['Banzkow', 'Berlin', 200],
  ['Frankfurt (Oder)', 'Dietrichswalde', 480],
  ['Cottbus', 'Moritzburg', 95],
  ['Plauen', 'Bamberg', 160],
  ['Offenburg', 'Straßburg', 25],
  ['Pforzheim', 'Stuttgart', 50],
  ['Ulm', 'Augsburg', 85],
];

const realm: RealmNetwork = { regions, lines };

export function realmNetwork(): RealmNetwork {
  return realm;
}
