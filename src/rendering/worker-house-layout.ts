import { point } from './modular/assembly';

export const WORKER_HOUSE = {
  unit: 5.6,
  depth: 7.2,
  base: 0.24,
  eave: 3.75,
  rise: 2.65,
};
export const WORKER_HOUSE_VARIANTS = {
  farm: 'Bauernhaus mit Scheunentor',
  croft: 'Dorfhaus mit Fensterläden',
  estate: 'Zweigeschossiges Putzhaus mit Gärten',
  'estate-house': 'Modul · Zweigeschossiges Putzhaus',
  single: 'Kleines Wohnhaus mit Garten',
  double: 'Doppelhaus mit zwei Gärten',
  'single-rear': 'Kleines Wohnhaus mit Garten hinter dem Haus',
  'double-rear': 'Doppelhaus mit Gärten hinter dem Haus',
  house: 'Modul · Doppelhaus ohne Garten',
  cottage: 'Modul · Kleines Wohnhaus',
  garden: 'Modul · Nutzgarten 5,6 × 10 m',
  shed: 'Modul · Holzschuppen',
  fence: 'Modul · Lattenzaun 2 m',
  gate: 'Modul · Gartentor',
  bed: 'Modul · Gemüsebeet',
  laundry: 'Modul · Wäscheleine',
  bench: 'Modul · Gartenbank',
  pump: 'Ortsausstattung · Schwengelpumpe mit Steintrog',
  advert: 'Ortsausstattung · Litfaßsäule',
  memorial: 'Ortsausstattung · Kriegerdenkmal 1870/71',
  grocer: 'Kolonialwarenhandlung mit Wohnung',
  bakery: 'Bäckerei mit Backstube',
  inn: 'Bahnhofswirtschaft „Zum Bahnhof“',
  post: 'Kaiserliches Postamt',
  'pasture-sheep': 'Weide · Schaf',
  'pasture-cow': 'Weide · Kuh',
  'pasture-horse': 'Weide · Pferd',
  haystack: 'Feld · Heuhaufen',
  barn: 'Feldscheune mit zweiflügeligem Tor',
  smithy: 'Schmiede mit Remise und Beschlagstand',
  firehouse: 'Spritzenhaus mit Schlauchturm',
  pond: 'Ortsausstattung · Löschteich',
  telegraph: 'Ortsausstattung · Telegrafenmast',
  school: 'Volksschule mit Lehrerwohnung',
  bar: 'Ortsausstattung · Reck auf dem Schulhof',
  'flag-reich': 'Ortsausstattung · Fahnenmast mit Reichsflagge',
  'flag-prussia': 'Ortsausstattung · Fahnenmast mit preußischer Flagge',
  abort: 'Abortgebäude am Bahnhof',
  milk: 'Ortsausstattung · Milchbank mit Kannen',
  'goods-shed': 'Güterschuppen mit Lade- und Straßenrampe',
  church: 'Dorfkirche mit Westturm und Querschiff',
  churchyard: 'Kirchhof mit Dorfkirche, Gräbern und weißer Mauer',
} as const;
export type WorkerHouseVariant = keyof typeof WORKER_HOUSE_VARIANTS;
export type HouseOpening = {
  x: number;
  z: number;
  width: number;
  height: number;
  door?: boolean;
};
export function houseWidth(units: number) {
  return WORKER_HOUSE.unit * units;
}
export function houseUnitCenters(units: number) {
  return Array.from(
    { length: units },
    (_, i) => (i - (units - 1) / 2) * WORKER_HOUSE.unit,
  );
}
export function houseOpenings(units: number, front: boolean): HouseOpening[] {
  return houseUnitCenters(units).flatMap((x) =>
    front
      ? [
          houseWindow(x - 1.65),
          { x, z: 0.24, width: 0.98, height: 2.35, door: true },
          houseWindow(x + 1.65),
        ]
      : [houseWindow(x - 1.3), houseWindow(x + 1.3)],
  );
}
export function houseWindow(
  x: number,
  z = 1.05,
  width = 1.12,
  height = 1.65,
): HouseOpening {
  return { x, z, width, height };
}
export const houseWall = (
  id: string,
  width: number,
  x: number,
  y: number,
  yaw: number,
  openings: HouseOpening[],
) => ({ id, width, origin: point(x, y), yaw, openings });
export function houseWalls(units: number) {
  const w = houseWidth(units),
    d = WORKER_HOUSE.depth;
  const ends = () => [houseWindow(-1.65), houseWindow(1.65)];
  return [
    houseWall('front', w, 0, d / 2, 0, houseOpenings(units, true)),
    houseWall('back', w, 0, -d / 2, Math.PI, houseOpenings(units, false)),
    houseWall('east', d, w / 2, 0, -Math.PI / 2, ends()),
    houseWall('west', d, -w / 2, 0, Math.PI / 2, ends()),
  ];
}
