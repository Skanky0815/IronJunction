import { cargoReviewCases } from '../cargo-review-cases';
import { cargoReviewState } from '../cargo-review-state';
import type { TestLevel } from '../kit';

const cases = [
  ['kohle', 'Kohle', 'omk'],
  ['holz', 'Schnittholz', 'ssml'],
  ['fisch', 'Seefisch', 'fischwagen'],
  ['saecke', 'Kartoffeln', 'g'],
  ['kisten', 'Stückgut', 'g'],
] as const;
export function levels(): TestLevel[] {
  return cases.map(([key, commodity, model]) => ({
    id: 'hof-' + key,
    title: { name: 'Ladehof G4', kind: commodity },
    build() {
      const samples = cargoReviewCases().filter(
        (c) => c.commodity === commodity,
      );
      const sample = samples.find((c) => c.wagon.key === model) ?? samples[0];
      const s = cargoReviewState(
        { ...sample, route: ['grossstadt', 'g4'] },
        'arbeit',
        1,
        'westhafen',
      );
      s.paused = false;
      return s;
    },
  }));
}
