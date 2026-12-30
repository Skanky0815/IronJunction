import {
  enclosedEnd,
  prLocal,
  prLocalKeys,
  prVan,
  pr84,
  prRevised,
  prAB96,
  prCompartment,
  prCompartment91,
} from '../shared/pr-local';
import { localBase } from '../shared/bay-local-spec';
import type { WagonDraft } from './wagon-classes';

type Key = (typeof prLocalKeys)[number];
function buildYear(key: Key) {
  if (prCompartment(key))
    return Object.hasOwn(prCompartment91, key) ? 1891 : 1883;
  if (Object.hasOwn(prAB96, key)) return 1896;
  if (key === 'prPwi99') return 1906;
  if (key === 'prDi94') return 1894;
  if (Object.hasOwn(prRevised, key)) return 1891;
  return Object.hasOwn(pr84, key) ? 1884 : 1886;
}
function base(key: Key) {
  const car = prLocal[key];
  return {
    key,
    mark: car.name,
    model: car.name,
    group: 'Person' as const,
    since: buildYear(key),
    weight: 10,
    axles: 2,
    axleBase: localBase(key),
    length: car.length,
  };
}
function baggage(key: Key): WagonDraft {
  const post = key === 'prPPost86';
  const capacity = post ? 2 : 10;
  return {
    ...base(key),
    shape: 'van',
    capacity,
    name: post ? 'Post- und Gepäckwagen' : 'Gepäckwagen mit Zugführerkanzel',
    loads: post ? ['Briefe', 'Pakete'] : ['Reisegepäck', 'Expressgut'],
    goods: [
      {
        commodity: post ? 'Post' : 'Expressgut',
        amount: capacity,
        duration: post ? 45 : 90,
      },
    ],
    assumed: ['Eigengewicht', post ? 'Ladegewicht' : 'Achsstand'],
    info: 'Preußischer Nebenbahnwagen mit einer offenen Bühne, Handbremse und Druckluftbremse.',
  };
}
function seating(key: Key) {
  const n = prLocal[key].seats;
  const ab = key.startsWith('prAB'),
    bc = key.startsWith('prBC');
  const grade = ab
    ? 'I./II.'
    : bc
      ? 'II./III.'
      : key.startsWith('prDi')
        ? 'IV.'
        : 'III.';
  const seats = ab
    ? '16 I. · 16 II.'
    : bc
      ? '16 II. · ' + (n - 16) + ' III.'
      : n + ' ' + grade;
  return { grade, seats };
}
function passenger(key: Key): WagonDraft {
  const { grade, seats } = seating(key);
  const ends = enclosedEnd(key, -1)
    ? 'geschlossenen Vorbauten'
    : enclosedEnd(key, 1)
      ? 'einer offenen Bühne und einem geschlossenen Vorbau'
      : 'offenen Bühnen';
  return {
    ...base(key),
    shape: prCompartment(key) ? 'compartment' : 'corridor',
    capacity: 0,
    name:
      (prCompartment(key) ? 'Abteilwagen ' : 'Durchgangswagen ') +
      grade +
      ' Klasse',
    seats: seats + ' Klasse',
    loads: ['Reisende'],
    assumed: ['Eigengewicht', 'Sitzplätze'],
    info: prCompartment(key)
      ? 'Preußischer Abteilwagen mit seitlichen Drehtüren, Handbremse und Druckluftbremse.'
      : 'Preußischer Nebenbahnwagen mit ' +
        ends +
        ', Handbremse und durchgehender Druckluftbremse.',
  };
}
export const prLocalWagons = prLocalKeys.map((key) =>
  prVan(key) ? baggage(key) : passenger(key),
);
