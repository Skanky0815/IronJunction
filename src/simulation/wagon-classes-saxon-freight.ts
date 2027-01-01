import { freightLoad } from './wagon-cargo';
import { FLAT_WAGON_VARIANTS } from '../shared/flat-wagon-variants';
import type { WagonDraft } from './wagon-classes';
export function coveredGoods(capacity: number): WagonDraft['goods'] {
  return [
    {
      commodity: 'Stückgut',
      amount: capacity,
      duration: Math.round(capacity * 7.5),
    },
    freightLoad('Kartoffeln', capacity, 1),
    freightLoad('Getreidesäcke', capacity, 1),
  ];
}
export const sax416Wagons: WagonDraft[] = [false, true].map((cab) => ({
  key: cab ? 'sax416cab' : 'sax416',
  ...FLAT_WAGON_VARIANTS[cab ? 'sax416-cab' : 'sax416'],
  mark: 'O3',
  name: 'Sächsischer O3 ' + (cab ? 'mit Bremserhaus' : 'ohne Bremse'),
  group: 'Güter',
  shape: 'open',
  pattern: 'Sachsen · O3 Nr. 416',
  since: 1895,
  axles: 2,
  weight: cab ? 8 : 7,
  capacity: 15,
  cab: cab ? 'always' : 'none',
  ...(cab ? {} : { brakeAlternative: 'sax416cab' }),
  loads: ['Kohle'],
  goods: [{ commodity: 'Kohle', amount: 15, duration: 150 }],
  assumed: saxonEstimates(cab),
  info:
    'Offener Zweiachser für 15 t Kohle mit 4,50 m Achsstand. ' +
    (cab ? 'Handbremse im Bremserhaus.' : 'Ungebremste Ausführung.'),
}));
export const saxonOpenWagons = (['sax447', 'sax484'] as const).flatMap(
  (sheet) => [false, true].map((seat) => saxonOpen(sheet, seat)),
);
function saxonOpen(sheet: 'sax447' | 'sax484', seat: boolean): WagonDraft {
  const coke = sheet === 'sax484';
  return {
    key: seat ? sheet + 'cab' : sheet,
    ...FLAT_WAGON_VARIANTS[seat ? (`${sheet}-cab` as const) : sheet],
    mark: 'O2',
    name:
      (coke ? 'Sächsischer Kokswagen ' : 'Sächsischer offener Wagen ') +
      (seat ? 'mit Bremsersitz' : 'ohne Bremse'),
    group: 'Güter',
    shape: coke ? 'high-open' : 'open',
    pattern: coke ? 'Sachsen · Kokswagen Nr. 484' : 'Sachsen · O2 Nr. 447',
    since: 1880,
    axles: 2,
    weight: seat ? 6 : 5.5,
    capacity: 10,
    cab: 'none',
    ...(seat ? {} : { brakeAlternative: sheet + 'cab' }),
    loads: coke ? ['Koks', 'Kohle'] : ['Kohle'],
    goods: [{ commodity: 'Kohle', amount: 10, duration: 100 }],
    assumed: saxonEstimates(seat),
    info: saxonInfo(coke, seat),
  };
}
function saxonInfo(coke: boolean, seat: boolean) {
  return (
    (coke
      ? 'Hochbordwagen für Koks und Kohle, Ladegewicht 10 t. '
      : 'Kurzer offener Zweiachser für 10 t Kohle. ') +
    (seat
      ? 'Der Bremser bedient die Handbremse vom offenen Sitz aus.'
      : 'Ungebremste Ausführung.')
  );
}

function saxonEstimates(seat: boolean) {
  return [
    'Gebaut ab',
    'Eigengewicht',
    'Länge über Puffer',
    'Anstrich',
    ...(seat ? ['Bremsgewicht'] : []),
  ];
}

export const sax349Wagons: WagonDraft[] = [false, true].map((seat) => ({
  key: seat ? 'sax349cab' : 'sax349',
  ...FLAT_WAGON_VARIANTS[seat ? 'sax349-cab' : 'sax349'],
  mark: 'G',
  name:
    'Sächsischer gedeckter Wagen ' + (seat ? 'mit Bremsersitz' : 'ohne Bremse'),
  group: 'Güter',
  shape: 'covered',
  pattern: 'Sachsen · Nr. 349',
  since: 1880,
  axles: 2,
  weight: seat ? 7 : 6.5,
  capacity: 10,
  cab: 'none',
  ...(seat ? {} : { brakeAlternative: 'sax349cab' }),
  loads: ['Stückgut', 'Kartoffeln', 'Getreidesäcke'],
  goods: coveredGoods(10),
  assumed: saxonEstimates(seat),
  info:
    'Gedeckter Zweiachser für 10 t Stückgut oder Sackware. ' +
    (seat
      ? 'Die Handbremse wirkt nur mit besetztem Bremsersitz.'
      : 'Ungebremste Ausführung.'),
}));

const pairedCovered = (['sax322', 'sax316', 'sax316gm'] as const).flatMap(
  (sheet) => [false, true].map((cab) => saxonCovered(sheet, cab)),
);
export const saxonCoveredWagons = [
  ...pairedCovered,
  ...(['sax316gm98', 'sax316gm00'] as const).map((key) => ({
    ...saxonCovered('sax316gm', false),
    key,
    ...FLAT_WAGON_VARIANTS[key],
    brakeAlternative: undefined,
    since: key === 'sax316gm98' ? 1898 : 1900,
    pattern: FLAT_WAGON_VARIANTS[key].model,
    name:
      'Sächsischer ' +
      FLAT_WAGON_VARIANTS[key].model.split(' · ')[1] +
      ' ohne Bremse',
  })),
];
type CoveredSheet = 'sax322' | 'sax316' | 'sax316gm';
function saxonCovered(sheet: CoveredSheet, cab: boolean): WagonDraft {
  const g2 = sheet === 'sax322',
    gm = sheet === 'sax316gm',
    capacity = g2 ? 10 : 15,
    mark = gm ? 'Gm' : g2 ? 'G2' : 'G3';
  return {
    key: cab ? sheet + 'cab' : sheet,
    ...FLAT_WAGON_VARIANTS[cab ? (`${sheet}-cab` as const) : sheet],
    mark,
    name: 'Sächsischer ' + mark + (cab ? ' mit Bremserhaus' : ' ohne Bremse'),
    group: 'Güter',
    shape: 'covered',
    pattern: coveredPattern(sheet, cab, mark),
    since: gm ? (cab ? 1918 : 1900) : g2 ? 1888 : 1893,
    axles: 2,
    weight: (g2 ? 7 : 8.5) + Number(cab),
    capacity,
    cab: cab ? 'always' : 'none',
    ...(cab ? {} : { brakeAlternative: sheet + 'cab' }),
    loads: ['Stückgut', 'Kartoffeln', 'Getreidesäcke'],
    goods: coveredGoods(capacity),
    assumed: gm
      ? [...coveredEstimates(cab), 'Gebaut ab', 'Ladegewicht', 'Achsstand']
      : g2
        ? saxonEstimates(cab)
        : coveredEstimates(cab),
    info: coveredInfo(capacity, cab),
  };
}
function coveredPattern(sheet: CoveredSheet, cab: boolean, mark: string) {
  return sheet === 'sax316gm'
    ? FLAT_WAGON_VARIANTS[cab ? 'sax316gm-cab' : 'sax316gm'].model
    : 'Sachsen · ' + mark + ' Nr. ' + sheet.slice(3);
}
export function coveredInfo(capacity: number, cab: boolean) {
  return (
    'Gedeckter Zweiachser für ' +
    capacity +
    ' t Stückgut oder Sackware. ' +
    (cab
      ? 'Die Handbremse wirkt nur bei besetztem Bremserhaus.'
      : 'Ungebremste Ausführung.')
  );
}
function coveredEstimates(cab: boolean) {
  return [
    'Eigengewicht',
    'Länge über Puffer',
    ...(cab ? ['Bremsgewicht'] : []),
  ];
}
