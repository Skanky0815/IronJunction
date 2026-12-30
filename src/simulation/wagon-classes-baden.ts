import { badenCars, badenKeys } from '../shared/baden-local';
import type { WagonDraft } from './wagon-classes';

const grades = {
  badBi12: ['II. Klasse', 1912],
  badCi01: ['III. Klasse', 1901],
  badBCi11: ['II./III. Klasse', 1911],
  badDi11: ['IV. Klasse', 1911],
} as const;
export const badenWagons: WagonDraft[] = badenKeys.map((key) => {
  const car = badenCars[key];
  const [grade, since] = grades[key];
  return {
    key,
    mark: car.name,
    model: car.name,
    name: 'Durchgangswagen ' + grade,
    group: 'Person',
    shape: 'corridor',
    since,
    weight: 15,
    axles: 2,
    axleBase: 8,
    length: car.length,
    capacity: 0,
    seats:
      key === 'badBCi11' ? '16 II. · 36 III. Klasse' : car.seats + ' ' + grade,
    loads: ['Reisende'],
    assumed: ['Eigengewicht', 'Sitzplätze', 'Länge über Puffer', 'Achsstand'],
    info: 'Badischer Zweiachser mit offenen Bühnen, Handbremse und durchgehender Druckluftbremse.',
  };
});
