import { freightLoad, stakeFreight } from './wagon-cargo';
import {
  FLAT_WAGON_VARIANTS,
  saxonStyles,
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
export const saxonWagons: WagonDraft[] = saxonStyles.map(
  ({ key, variant, name }) => ({
    key,
    ...FLAT_WAGON_VARIANTS[variant],
    mark: 'Sml',
    name: 'Sächsischer Rungenwagen · ' + name,
    group: 'Güter',
    shape: 'stake',
    since: 1914,
    axles: 2,
    weight: 10.3,
    capacity: 15,
    cab: 'always',
    loads: ['Rundholz', 'Schnittholz'],
    goods: stakeFreight().filter(
      (g) => g.commodity === 'Rundholz' || g.commodity === 'Schnittholz',
    ),
    assumed: ['Gattungszeichen', 'Eigengewicht', 'Bremsgewicht', 'Anstrich'],
    info:
      'Sächsischer offener Wagen mit hölzernen Einsteckrungen und Spindelbremse. ' +
      (key === 'sax15'
        ? 'Rotbrauner Verbandsanstrich mit hellen Anschriften.'
        : 'Älterer grauer Anstrich mit gelben Anschriften als angenommene Variante.'),
  }),
);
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
