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
