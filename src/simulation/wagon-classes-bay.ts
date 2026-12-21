import { gwl, bayPost, localCars } from '../shared/bay-local-spec';
import { bayCars } from '../shared/bay-coach-step';
import type { WagonDraft } from './wagon-classes';

const series = {
  bay01: { since: 1901, pattern: 'Blatt 77', weight: 35.95 },
  bay08: { since: 1908, pattern: 'Blatt 80', weight: 42 },
  bay11: { since: 1911, pattern: 'Blatt 179', weight: bayCars.bay11.weight },
  bay06: { since: 1909, pattern: 'Blatt 231', weight: bayCars.bay06.weight },
};

function bayWagon(key: keyof typeof bayCars): WagonDraft {
  const car = bayCars[key];
  const [mark, name] = car.model.split(' · ');
  const baggage = key === 'bay06';
  return {
    key,
    mark,
    name,
    model: car.model,
    ...series[key],
    group: 'Person',
    shape: baggage ? 'van' : 'corridor',
    axles: 4,
    length: car.length,
    bogieBase: 2 * car.pivot,
    axleBase: car.base,
    capacity: baggage ? 10 : 0,
    ...details(key),
  };
}

export const bayWagons = (Object.keys(bayCars) as (keyof typeof bayCars)[]).map(
  bayWagon,
);
function details(key: keyof typeof bayCars) {
  const baggage = key === 'bay06';
  return {
    seats: baggage
      ? undefined
      : key === 'bay11'
        ? '64 III. Klasse'
        : '8 I. · 27 II. Klasse',
    loads: baggage ? ['Reisegepäck', 'Expressgut'] : ['Reisende'],
    info: baggage
      ? 'Bayerischer Schnellzug-Gepäckwagen mit Zugführerkanzel und zwei Schiebetüren je Seite. Eigene Wagen erhalten keine Gepäckaufträge.'
      : key === 'bay11'
        ? 'Bayerischer Schnellzugwagen mit acht Abteilen dritter Klasse und Holzlattenbänken.'
        : 'Bayerischer Schnellzugwagen erster und zweiter Klasse mit Seitengang und Faltenbalgübergängen.',
    assumed: baggage
      ? ['Ladegewicht']
      : key === 'bay08'
        ? ['Eigengewicht']
        : [],
  };
}

export const localBaggageWagon: WagonDraft = {
  key: 'gwl',
  model: gwl.name,
  mark: gwl.name,
  name: 'Lokalbahn-Gepäckwagen',
  group: 'Person',
  shape: 'van',
  since: 1896,
  pattern: 'Blatt 631',
  weight: 9,
  axles: 2,
  axleBase: gwl.base,
  length: gwl.length,
  capacity: 5,
  loads: ['Reisegepäck', 'Expressgut'],
  goods: [{ commodity: 'Expressgut', amount: 5, duration: 60 }],
  assumed: ['Eigengewicht', 'Ladegewicht'],
  info: 'Bayerischer Lokalbahn-Gepäckwagen mit zwei offenen Bühnen, seitlichen Ladeschiebetüren und Handbremse. Im Spiel bis zu 5 t Expressgut.',
};
export const localPostWagon: WagonDraft = {
  key: 'pwpostl',
  model: bayPost.name,
  mark: bayPost.name,
  name: 'Lokalbahn-Post- und Gepäckwagen',
  group: 'Person',
  shape: 'van',
  since: 1906,
  pattern: 'Blatt 606',
  weight: 8.2,
  axles: 2,
  axleBase: 5,
  length: bayPost.length,
  capacity: 2,
  loads: ['Briefe', 'Pakete'],
  goods: [{ commodity: 'Post', amount: 2, duration: 45 }],
  assumed: ['Ladegewicht'],
  info: 'Bayerischer Lokalbahnwagen mit Postabteil an der offenen Bühne und beidseitigen Schiebetüren zum Gepäckraum.',
};

export const localWagons: WagonDraft[] = Object.entries(localCars).map(
  ([key, c]) => ({
    key,
    mark: c.name,
    model: c.name,
    group: 'Person',
    shape: 'corridor',
    name:
      key === 'bcl05'
        ? 'Lokalbahnwagen II./III. Klasse'
        : key === 'cl06b'
          ? 'Lokalbahnwagen III. Klasse mit Dienstabteil'
          : 'Lokalbahnwagen III. Klasse',
    since: key === 'bcl05' ? 1905 : 1906,
    pattern:
      'Blatt ' + (key === 'bcl05' ? '523' : key === 'cl06a' ? '568' : '570'),
    weight: key === 'bcl05' ? 8.4 : 8.25,
    axles: 2,
    axleBase: 5,
    length: c.length,
    capacity: 0,
    seats:
      key === 'bcl05' ? '12 II. · 16 III. Klasse' : c.seats + ' III. Klasse',
    loads: ['Reisende'],
    assumed: ['Eigengewicht'],
    info:
      'Zweiachsiger Durchgangswagen mit offenen Bühnen, Westinghouse-Druckluftbremse und Handspindelbremse.' +
      (key === 'cl06b' ? ' Das Dienstabteil ersetzt sechs Sitzplätze.' : ''),
  }),
);
