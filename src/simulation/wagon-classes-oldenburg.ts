import { salonKeys, saloons } from '../shared/three-axle-coaches';
import { oldC } from '../shared/pr-local';
import { oldABC } from '../shared/bad-express';
import { localBase, oldPost } from '../shared/bay-local-spec';
import type { WagonDraft } from './wagon-classes';

export const oldCars = { oldC, oldABC, oldPost };
const common = {
  group: 'Person' as const,
  since: 1910,
  capacity: 0,
  loads: ['Reisende'],
  assumed: [
    'Eigengewicht',
    'Sitzplätze',
    'Achsstand',
    'Länge über Puffer',
    'Gebaut ab',
    'Bremsgewicht',
  ],
};
const specialCars = salonKeys.map((key): WagonDraft => {
  const hof = key === 'old90',
    spec = saloons[key];
  return {
    ...common,
    key,
    mark: 'Salon3',
    model: spec.model,
    name: hof
      ? 'Oldenburgischer Hofwagen Nr. 1'
      : 'Oldenburgischer Aussichtswagen Nr. 26',
    pattern: hof ? 'Salon3 Old 90' : 'Salon3 Old 91',
    since: hof ? 1890 : 1891,
    shape: 'corridor',
    axles: 3,
    axleBase: 2 * spec.pivot,
    length: spec.length,
    weight: hof ? 20.85 : 16.74,
    ...(hof ? {} : { cab: 'always' as const }),
    assumed: ['Bremsgewicht', 'Höchstgeschwindigkeit'],
    info: hof
      ? 'Bis 1918 Hofwagen. Einstiege an beiden Enden, Raumaufteilung vor dem Umbau von 1928.'
      : 'Salonwagen mit Aussichtsraum an einem Ende und Bremserbühne am anderen Ende.',
  };
});
export const oldCoaches: WagonDraft[] = [
  ...specialCars,
  {
    ...common,
    key: 'oldPost',
    mark: 'PwPost',
    name: 'Oldenburgischer Gepäck- und Postwagen',
    model: oldPost.name,
    pattern: 'PwPost Old',
    since: 1897,
    shape: 'van',
    length: oldPost.length,
    axles: 2,
    axleBase: localBase('oldPost'),
    weight: 9.9,
    capacity: 2,
    loads: ['Briefe', 'Pakete', 'Expressgut'],
    goods: [
      { commodity: 'Post', amount: 2, duration: 45 },
      { commodity: 'Expressgut', amount: 2, duration: 90 },
    ],
    assumed: [
      'Ladegewicht',
      'Gebaut ab',
      'Bremsgewicht',
      'Länge über Puffer',
      'Höchstgeschwindigkeit',
    ],
    info: 'Getrennte Räume für Post und Expressgut mit eigenen Flügeltüren. Handbremse im Gepäckraum.',
  },
  {
    ...common,
    key: 'oldC',
    mark: 'C',
    model: oldC.name,
    name: 'Oldenburgischer Abteilwagen III. Klasse',
    pattern: 'C old 10/13',
    shape: 'compartment',
    length: oldC.length,
    axles: 2,
    axleBase: localBase('oldC'),
    weight: 17,
    cab: 'always',
    seats: oldC.seats + ' III. Klasse',
    info: 'Sieben Abteile mit seitlichen Drehtüren, erhöhtem Bremserhaus und Druckluftbremse.',
  },
  {
    ...common,
    key: 'oldABC',
    mark: 'ABC4ü',
    model: oldABC.model,
    name: 'Oldenburgischer Schnellzugwagen I./II./III. Klasse',
    pattern: 'ABC4ü old 10',
    shape: 'corridor',
    length: oldABC.length,
    axles: 4,
    bogieBase: oldABC.pivot * 2,
    axleBase: 2.5,
    weight: 39,
    seats: '8 I. · 12 II. · 32 III. Klasse',
    info: 'Schnellzugwagen mit Seitengang, acht Abteilen in drei Klassen und geschlossenen Übergängen.',
  },
];
