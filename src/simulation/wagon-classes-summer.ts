import { summerCars } from '../shared/saxon-summer';
import { localBase } from '../shared/bay-local-spec';
import type { WagonDraft } from './wagon-classes';

const assumed = [
  'Eigengewicht',
  'Länge über Puffer',
  'Achsstand',
  'Sitzplätze',
  'Höchstgeschwindigkeit',
];
export const summerWagons = (['saxSummer', 'saxFourth'] as const).map(
  (key): WagonDraft => {
    const c = summerCars[key],
      fourth = key === 'saxFourth';
    return {
      key,
      mark: c.name,
      model: c.name,
      group: 'Person',
      shape: 'corridor',
      name: fourth
        ? 'Sommerwagen · Umbau IV. Klasse'
        : 'Sommerwagen III. Klasse',
      since: fourth ? 1908 : 1894,
      weight: 11,
      axles: 2,
      axleBase: localBase(key),
      length: c.length,
      capacity: 0,
      seats: c.seats + (fourth ? ' IV. Klasse' : ' III. Klasse'),
      loads: ['Reisende'],
      assumed: [...assumed],
      info: fourth
        ? 'Beheizter Umbau für die IV. Klasse. Die graue Lackierung ist eine Annahme.'
        : 'Sächsischer Fakultativwagen mit offenen Bühnen im braunen Sommeranstrich ab 1898. Im Spiel für Reisende eingerichtet.',
    };
  },
);
