import { freightLoad, mineralFreight, stakeFreight } from './wagon-cargo';
import {
  FLAT_WAGON_VARIANTS,
  saxonStyles,
  bay310Styles,
  bay310Loads,
} from '../shared/flat-wagon-variants';
import type { WagonDraft } from './wagon-classes';
export const flatWagons: WagonDraft[] = [false, true].map((cab) => ({
  key: cab ? 'smlprcab' : 'smlpr',
  shape: 'stake',
  mark: 'Sml',
  model: FLAT_WAGON_VARIANTS[cab ? 'iid5-cab' : 'iid5'].model,
  name: `Preußischer Rungenwagen II d 5${cab ? ' mit Bremserhaus' : ''}`,
  group: 'Güter',
  pattern: 'II d 5',
  since: 1896,
  axles: 2,
  axleBase: 6,
  length: FLAT_WAGON_VARIANTS[cab ? 'iid5-cab' : 'iid5'].length,
  weight: cab ? 10.3 : 9.5,
  capacity: 15,
  cab: cab ? 'always' : 'none',
  ...(cab ? {} : { brakeAlternative: 'smlprcab' }),
  loads: ['Rundholz', 'Schnittholz', 'Fahrzeuge'],
  goods: stakeFreight(),
  assumed: ['Länge über Puffer', 'Eigengewicht', 'Achsstand', 'Ladegewicht'],
  info: `Älterer preußischer Rungenwagen nach II d 5. ${cab ? 'Mit besetzbarem Bremserhaus und Handbremse.' : 'Ungebremste Ausführung ohne Bühne.'} Für Holz, größere Fahrzeuge, Maschinen und kurze Stahlprofile.`,
}));
function timberFreight() {
  return stakeFreight().filter(
    (g) => g.commodity === 'Rundholz' || g.commodity === 'Schnittholz',
  );
}
export const bay349WagonClass: WagonDraft = {
  key: 'bay349',
  ...FLAT_WAGON_VARIANTS.bay349,
  mark: 'R',
  name: 'Bayerischer Rungenwagen R Bay 90 · Blatt 349',
  group: 'Güter',
  shape: 'stake',
  pattern: 'Blatt 349',
  since: 1890,
  axles: 2,
  weight: 7.3,
  capacity: 15,
  cab: 'none',
  loads: ['Rundholz', 'Schnittholz'],
  goods: timberFreight(),
  assumed: ['Ladegewicht', 'Anstrich'],
  info: 'Ungebremster Zweiachser mit 14 Holzrungen und 40 cm hohen Bordwänden. Lädt bis zu 14 t Rundholz oder Schnittholz.',
};
export const bay351WagonClass: WagonDraft = {
  key: 'bay351',
  ...FLAT_WAGON_VARIANTS.bay351,
  mark: 'SmlRu',
  name: 'Bayerischer Rungenwagen Rm Bay 01 · Blatt 351 mit Bremserhaus',
  group: 'Güter',
  shape: 'stake',
  pattern: 'Blatt 351',
  since: 1901,
  axles: 2,
  weight: 9.9,
  capacity: 15,
  cab: 'always',
  loads: ['Rundholz', 'Schnittholz'],
  goods: timberFreight(),
  assumed: ['Ladegewicht', 'Bremsgewicht', 'Anstrich'],
  info: 'Zweiachser mit 14 Holzrungen und geschlossenem Bremserhaus. Die Handbremse wirkt bei besetztem Bremserhaus. Lädt bis zu 14 t Rundholz oder Schnittholz.',
};
export const bay356WagonClass: WagonDraft = {
  key: 'bay356',
  ...FLAT_WAGON_VARIANTS.bay356,
  mark: 'Sml',
  name: 'Bayerischer Plattformwagen · Blatt 356 mit Bremserhaus',
  group: 'Güter',
  shape: 'stake',
  pattern: 'Blatt 356',
  since: 1892,
  axles: 2,
  weight: 10.3,
  capacity: 15,
  cab: 'always',
  loads: ['Rundholz', 'Schnittholz'],
  goods: timberFreight(),
  assumed: ['Eigengewicht', 'Ladegewicht', 'Bremsgewicht', 'Anstrich'],
  info: 'Zweiachsiger Plattformwagen mit acht eisernen Steckrungen und geschlossenem Bremserhaus. Die Handbremse wirkt bei besetztem Bremserhaus. Für bis zu 14 t Rundholz oder Schnittholz.',
};
export const bay358WagonClass: WagonDraft = {
  key: 'bay358',
  ...FLAT_WAGON_VARIANTS.bay358,
  mark: 'Sml',
  name: 'Bayerischer Plattformwagen · Blatt 358 I',
  group: 'Güter',
  shape: 'stake',
  pattern: 'Blatt 358 I',
  since: 1890,
  axles: 3,
  weight: 8.1,
  capacity: 15,
  cab: 'none',
  loads: ['Rundholz', 'Schnittholz'],
  goods: timberFreight(),
  assumed: ['Anstrich'],
  info: 'Dreiachsiger Plattformwagen mit acht eisernen Steckrungen und niedrigen Bordwänden. Ohne Handbremse. Für bis zu 14 t Rundholz oder Schnittholz.',
};
export const saxonWagons: WagonDraft[] = saxonStyles.map((style) => {
  const { key, variant, name } = style;
  const rm = 'since' in style;
  return {
    key,
    ...FLAT_WAGON_VARIANTS[variant],
    mark: rm ? 'Rm' : 'Sml',
    name: 'Sächsischer Rungenwagen · ' + name,
    group: 'Güter',
    shape: 'stake',
    since: rm ? style.since : 1914,
    axles: 2,
    weight: 10.3,
    capacity: 15,
    cab: 'always',
    loads: ['Rundholz', 'Schnittholz'],
    goods: timberFreight(),
    assumed: saxonAssumptions(rm),
    info:
      'Sächsischer offener Wagen mit hölzernen Einsteckrungen und Spindelbremse. ' +
      (rm
        ? 'Dunkler Anstrich mit hellen Anschriften.'
        : key === 'sax15'
          ? 'Rotbrauner Verbandsanstrich mit hellen Anschriften.'
          : 'Älterer grauer Anstrich mit gelben Anschriften als angenommene Variante.'),
  };
});
function bay310Freight(high: boolean): NonNullable<WagonDraft['goods']> {
  return [
    ...mineralFreight(12.5, 75, 125),
    { commodity: 'Rundholz', amount: 12, duration: 120 },
    freightLoad('Zuckerrüben', high ? 12.5 : 10, 4),
    freightLoad('Rübenschnitzel', high ? 10 : 8, 4),
    freightLoad('Ton', 12.5, 4),
    freightLoad('Ziegel', 12.5, 7.5),
    freightLoad('Dachpfannen', 10, 7.5),
  ];
}
export const bay310Wagons: WagonDraft[] = bay310Styles.map(
  ({ key, variant, name, mark, weight }) => ({
    key,
    mark,
    weight,
    ...FLAT_WAGON_VARIANTS[variant],
    name: 'Offener Güterwagen · Blatt ' + name,
    group: 'Güter',
    shape: 'open',
    pattern: key === 'bay310' ? 'Blatt 310 I' : 'Blatt 310 II',
    since: 1871,
    axles: 2,
    capacity: 12.5,
    cab: 'none',
    loads: Object.values(bay310Loads),
    goods: bay310Freight(key === 'bay310hoch'),
    assumed: ['Eigengewicht', 'Anstrich'],
    info:
      'Bayerischer offener Wagen mit zwei Spriegeln und zweiflügeligen Ladetüren. Bordwandhöhe ' +
      (key === 'bay310' ? '1,10' : '1,35') +
      ' m. Ohne Handbremse.',
  }),
);
export const bay309Wagons: WagonDraft[] = [false, true].map((cab) => ({
  key: cab ? 'bay309cab' : 'bay309',
  ...FLAT_WAGON_VARIANTS[cab ? 'bay309-cab' : 'bay309'],
  mark: 'O',
  name: 'Ostbahnwagen · Blatt 309 ' + (cab ? 'mit' : 'ohne') + ' Bremserhaus',
  group: 'Güter',
  shape: 'open',
  pattern: 'Blatt 309',
  since: 1858,
  axles: 2,
  weight: cab ? 7.3 : 6.2,
  capacity: 12.5,
  cab: cab ? 'always' : 'none',
  ...(cab ? {} : { brakeAlternative: 'bay309cab' }),
  loads: ['Kohle', 'Schotter'],
  goods: mineralFreight(12.5, 75, 125).filter(
    (g) => g.commodity === 'Kohle' || g.commodity === 'Schotter',
  ),
  assumed: cab ? ['Bremsgewicht', 'Anstrich'] : ['Anstrich'],
  info:
    'Bayerischer Ostbahnwagen mit Giebelbalken für eine Wagendecke. Lädt bis zu 12,5 t Kohle oder Schotter. ' +
    (cab
      ? 'Die Handbremse wirkt bei besetztem Bremserhaus.'
      : 'Ungebremste Ausführung.'),
}));
export const bay313Wagons: WagonDraft[] = [false, true].map((cab) => ({
  key: cab ? 'bay313cab' : 'bay313',
  ...FLAT_WAGON_VARIANTS[cab ? 'bay313-cab' : 'bay313'],
  mark: 'O',
  name:
    'Ostbahn-Kohlewagen · Blatt 313 I ' +
    (cab ? 'mit' : 'ohne') +
    ' Bremserhaus',
  group: 'Güter',
  shape: 'open',
  pattern: 'Blatt 313 I',
  since: 1870,
  axles: 2,
  weight: cab ? 7 : 6,
  capacity: 10,
  cab: cab ? 'always' : 'none',
  ...(cab ? {} : { brakeAlternative: 'bay313cab' }),
  loads: ['Kohle'],
  goods: [{ commodity: 'Kohle', amount: 10, duration: 100 }],
  assumed: cab ? ['Bremsgewicht', 'Anstrich'] : ['Anstrich'],
  info:
    'Bayerischer Kohlewagen mit 80 cm hohen Blechwänden und zweiflügeligen Seitentüren. ' +
    (cab
      ? 'Die Handbremse wirkt bei besetztem Bremserhaus.'
      : 'Ungebremste Ausführung.'),
}));
export const railWagon: WagonDraft = {
  key: 'sml',
  shape: 'flat',
  mark: 'Sml',
  name: 'Schienenwagen, zweiachsig',
  model: FLAT_WAGON_VARIANTS.a11.model,
  group: 'Güter',
  pattern: 'A11',
  since: 1911,
  axles: 2,
  axleBase: 8,
  length: 14.4,
  weight: 9.5,
  capacity: 15,
  loads: ['Schnittholz', 'Walzprofile', 'Maschinen'],
  cab: 'none',
  goods: [
    { commodity: 'Schnittholz', amount: 14, duration: 150 },
    freightLoad('Schienen', 15, 5),
    freightLoad('Stahlprofile', 15, 5),
    freightLoad('Maschinen', 15, 10),
    freightLoad('Größere Fahrzeuge', 15, 10),
  ],
  assumed: ['Eigengewicht', 'Gebaut ab'],
  info: 'Langer Wagen der Verbandsbauart A11 mit steckbaren Stahlrungen, ohne Bordwände und ohne Handbremse. Im Spiel transportiert er Schnittholz; Walzprofile und Maschinen haben noch keine Warenaufträge.',
};

export const kaiserstuhlWagons: WagonDraft[] = [false, true].map((cab) => ({
  key: cab ? 'segcab' : 'seg',
  ...FLAT_WAGON_VARIANTS[cab ? 'seg-cab' : 'seg'],
  mark: 'O',
  name:
    'Offener Wagen der Kaiserstuhlbahn ' +
    (cab ? 'mit' : 'ohne') +
    ' Bremserhaus',
  group: 'Güter',
  shape: 'open',
  pattern: 'Kaiserstuhlbahn',
  since: 1894,
  axles: 2,
  weight: cab ? 7.56 : 6.53,
  capacity: 10,
  cab: cab ? 'always' : 'none',
  ...(cab ? {} : { brakeAlternative: 'segcab' }),
  loads: ['Kohle'],
  goods: [{ commodity: 'Kohle', amount: 10, duration: 100 }],
  assumed: cab ? ['Bremsgewicht', 'Anstrich'] : ['Anstrich'],
  info:
    'Offener Holzwagen der Kaiserstuhlbahn im badischen Wagenpark für 10 t Kohle. ' +
    (cab ? 'Die Handbremse wirkt nur mit Bremser.' : 'Ungebremste Ausführung.'),
}));

export {
  sax416Wagons,
  saxonOpenWagons,
  sax349Wagons,
  saxonCoveredWagons,
} from './wagon-classes-saxon-freight';

function saxonAssumptions(rm: boolean) {
  return [
    ...(rm
      ? ['Länge über Puffer', 'Achsstand', 'Ladegewicht']
      : ['Gattungszeichen']),
    'Eigengewicht',
    'Bremsgewicht',
    'Anstrich',
  ];
}
