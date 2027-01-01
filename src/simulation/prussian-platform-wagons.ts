import { threeAxle } from '../shared/three-axle-coaches';
import {
  additionalKeys,
  prussianAdditions,
  prussianStudies,
  studyFor,
  type AdditionalPrussian,
} from '../shared/prussian-three-axle';
import type { WagonDraft } from './wagon-classes';

const data = {
  pr214: [1897, '6 I. · 18 II. Klasse'],
  pr1538: [1908, '48 III. Klasse'],
  pr2429: [1908, '20 III. · 16 IV. Klasse'],
  pr2282: [1908, '20 III. · 16 IV. Klasse'],
  pr2653: [1908, '32 IV. Klasse'],
  pr2842: [1919, '32 IV. Klasse'],
} as const;
const description = {
  mixed: 'Eine offene Bühne und ein geschlossener Einstieg.',
  closed: 'Zwei geschlossene Einstiege.',
  open: 'Zwei offene Bühnen und Längsbänke für Reisende mit Traglasten.',
};
function wagon(key: AdditionalPrussian): WagonDraft {
  const car = prussianAdditions[key],
    spec = prussianStudies[studyFor(key)];
  const [since, seats] = data[key];
  const assumed = ['Sitzplätze'];
  if (key !== 'pr2842')
    assumed.push('Eigengewicht', 'Länge über Puffer', 'Achsstand');
  if (key !== 'pr2842' && key !== 'pr214') assumed.push('Gebaut ab');
  return {
    key,
    mark: spec.name,
    model: car.model,
    name: car.model.slice(spec.name.length + 3),
    group: 'Person',
    shape: 'corridor',
    since,
    pattern: 'Preußen · ' + car.detail,
    length: car.length,
    weight: key === 'pr2842' ? 20.3 : 20,
    axles: 3,
    axleBase: 2 * car.pivot,
    seats,
    capacity: 0,
    loads: ['Reisende'],
    info: description[spec.ends],
    assumed,
  };
}
export const prussianWagons = additionalKeys.map(wagon);
export function regionalWagon(key: 'pr1184' | 'bay1270'): WagonDraft {
  const car = threeAxle[key],
    pr = key === 'pr1184';
  const [mark, name] = car.model.split(' · ');
  return {
    key,
    mark,
    name,
    model: car.model,
    group: 'Person',
    shape: 'corridor',
    since: pr ? 1914 : 1899,
    pattern: pr ? 'Preußen · Ic3' : 'Bayern · Blatt 65',
    length: car.length,
    weight: pr ? 20 : 21,
    axles: 3,
    axleBase: 2 * car.pivot,
    seats: pr ? '16 II. · 26 III. Klasse' : '9 I. · 18 II. Klasse',
    capacity: 0,
    loads: ['Reisende'],
    info: pr
      ? 'Preußischer Nebenbahnwagen mit offener Bühne und geschlossenem Einstieg.'
      : 'Bayerischer Durchgangswagen mit Seitengang und Tonnendach.',
    assumed: ['Eigengewicht'],
  };
}
