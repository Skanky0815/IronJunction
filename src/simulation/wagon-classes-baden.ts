import {
  regionalExpress as badExpress,
  badExpressKeys,
  elExpressKeys,
} from '../shared/bad-express';
import { localBase, localTruck } from '../shared/bay-local-spec';
import {
  badenCars,
  badenKeys,
  badenFourKeys,
  baden99Keys,
  badenWideKeys,
  baden90,
  badenCi,
} from '../shared/baden-local';
import type { WagonDraft } from './wagon-classes';

const grades = {
  badCid87: ['III. Klasse', 1887],
  badCi92: ['III. Klasse', 1892],
  badCi10: ['III. Klasse', 1910],
  badBCi95: ['II./III. Klasse', 1895],
  badBi98: ['II. Klasse', 1898],
  badBi12: ['II. Klasse', 1912],
  badCi01: ['III. Klasse', 1901],
  badBCi11: ['II./III. Klasse', 1911],
  badDi11: ['IV. Klasse', 1911],
} as const;
function coachAssumptions(key: string) {
  return [
    'Eigengewicht',
    ...(key === 'badCi10' ? [] : ['Sitzplätze']),
    ...(Object.hasOwn(baden90, key) || Object.hasOwn(badenCi, key)
      ? []
      : ['Länge über Puffer', 'Achsstand']),
  ];
}
const twoAxleWagons: WagonDraft[] = badenKeys
  .filter((key): key is keyof typeof grades => Object.hasOwn(grades, key))
  .map((key) => {
    const car = badenCars[key];
    const [grade, since] = grades[key];
    return {
      key,
      mark: car.name,
      model: car.name,
      name:
        'Durchgangswagen ' + grade + (key === 'badCi92' ? ' · Umbau 1912' : ''),
      group: 'Person',
      shape: 'corridor',
      since,
      weight: 15,
      axles: 2,
      axleBase: localBase(key),
      length: car.length,
      capacity: 0,
      seats:
        grade === 'II./III. Klasse'
          ? '16 II. · ' + (car.seats - 16) + ' III. Klasse'
          : car.seats + ' ' + grade,
      loads: ['Reisende'],
      assumed: coachAssumptions(key),
      info: 'Badischer Zweiachser mit offenen Bühnen, Handbremse und durchgehender Druckluftbremse.',
    };
  });

const fourData = {
  badABBi99: [22, 1899, 31, 'I./II.', '12 I. · 40 II.'],
  badCCi99: [26, 1899, 30, 'III.', '72 III.'],
  badABBi96: [21, 1896, 31, 'I./II.', '12 I. · 40 II.'],
  badCCi97: [25, 1897, 30, 'III.', '68 III.'],
  badABBi03: [23, 1903, 31, 'I./II.', '10 I. · 39 II.'],
  badABCCi02: [24, 1902, 31, 'I./II./III.', '6 I. · 16 II. · 30 III.'],
  badCCi02: [27, 1902, 30, 'III.', '72 III.'],
} as const;
const fourAxleWagons = [...badenFourKeys, ...baden99Keys, ...badenWideKeys].map(
  (key): WagonDraft => {
    const c = badenCars[key];
    const [sheet, since, weight, grade, seats] = fourData[key];
    return {
      key,
      mark: c.name,
      model: c.name,
      name: 'Durchgangswagen ' + grade + ' Klasse',
      pattern: 'Baden · Blatt ' + sheet,
      group: 'Person',
      shape: 'corridor',
      since,
      weight,
      axles: 4,
      ...localTruck(key),
      length: c.length,
      capacity: 0,
      seats: seats + ' Klasse',
      loads: ['Reisende'],
      assumed: ['Eigengewicht'],
      info: 'Badischer Vierachser mit offenen Übergängen, Handbremse auf der Bühne und durchgehender Druckluftbremse.',
    };
  },
);
export const badenWagons = [...twoAxleWagons, ...fourAxleWagons];

const expressData = {
  elPp04: {
    weight: 32.5,
    since: 1904,
    pattern: 'E.L. · Skizze 141 a',
    info: 'Gastell-Packwagen mit erhöhtem Dienstabteil und geschlossenen Übergängen. Eigene Wagen erhalten keine Gepäckaufträge.',
  },
  elAbb97: {
    weight: 39,
    since: 1897,
    pattern: 'E.L. · Skizze 110',
    info: 'Gastell-Schnellzugwagen mit zwei Abteilen der I. und fünf der II. Klasse.',
  },
  badPw06: {
    weight: 32.5,
    since: 1906,
    pattern: 'Baden · Blatt 113',
    info: 'Gepäckwagen mit Zugführerkanzel und zwei Schiebetüren je Seite. Eigene Wagen erhalten keine Gepäckaufträge.',
  },
  badAB07: {
    weight: 39,
    since: 1907,
    pattern: 'Baden · Blatt 13',
    info: 'Schnellzugwagen mit Seitengang, zwei Abteilen der I. und fünf der II. Klasse.',
  },
  badC07: {
    weight: 38,
    since: 1907,
    pattern: 'Baden · Blatt 20',
    info: 'Schnellzugwagen mit Seitengang und acht Abteilen der III. Klasse.',
  },
};
export const badExpressWagons: WagonDraft[] = [
  ...badExpressKeys,
  ...elExpressKeys,
].map((key) => {
  const { model, length, pivot } = badExpress[key];
  const [mark, name] = model.split(' · ');
  const van = key === 'badPw06' || key === 'elPp04';
  return {
    key,
    mark,
    name,
    model,
    length,
    ...expressData[key],
    group: 'Person',
    shape: van ? 'van' : 'corridor',
    axles: 4,
    bogieBase: pivot * 2,
    axleBase: 2.5,
    capacity: van ? 10 : 0,
    seats: van
      ? undefined
      : key === 'badC07'
        ? '64 III. Klasse'
        : '8 I. · 30 II. Klasse',
    loads: van ? ['Reisegepäck', 'Expressgut'] : ['Reisende'],
    assumed: expressAssumptions(key),
  };
});

function expressAssumptions(key: string) {
  return [
    'Eigengewicht',
    'Höchstgeschwindigkeit',
    ...(key === 'badPw06' || key === 'elPp04'
      ? ['Ladegewicht']
      : key === 'badC07'
        ? ['Länge über Puffer']
        : []),
  ];
}
