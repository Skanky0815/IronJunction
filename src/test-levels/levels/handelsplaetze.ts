import { cargoReviewCases } from '../cargo-review-cases';
import { cargoReviewState } from '../cargo-review-state';
import type { TestLevel } from '../kit';

const cases = [
  ['lindenau', 'holzplatz', 'Rundholz', 'rundholz'],
  ['eichenfeld', 'kohle', 'Kohle', 'kohlehandel'],
] as const;
export function levels(): TestLevel[] {
  return cases.flatMap(([station, site, commodity, key]) =>
    [false, true].map((closed) => ({
      id: 'betrieb-' + key + (closed ? '-ruhe' : ''),
      title: {
        name:
          station === 'lindenau'
            ? 'Lindenau · Holzplatz'
            : 'Eichenfeld · Kohlehandel',
        kind: closed ? 'Abgefertigt' : 'Verladung',
      },
      build() {
        const sample = cargoReviewCases().find(
          (c) => c.commodity === commodity,
        )!;
        const state = cargoReviewState(
          { ...sample, route: [site, 'falkenried'] },
          closed ? 'fertig' : 'arbeit',
          1,
          station,
        );
        state.paused = false;
        return state;
      },
    })),
  );
}
