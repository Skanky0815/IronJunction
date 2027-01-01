import { cargoReviewCases } from '../cargo-review-cases';
import { cargoReviewState } from '../cargo-review-state';
import type { TestLevel } from '../kit';

export function levels(): TestLevel[] {
  return [false, true].map((closed) => ({
    id: 'betrieb-gueterrampe' + (closed ? '-ruhe' : ''),
    title: {
      name: 'Rosenburg · Güterrampe',
      kind: closed ? 'Abgefertigt' : 'Stückgut verladen',
    },
    build() {
      const sample = cargoReviewCases().find((c) =>
        c.key.startsWith('g-stückgut-'),
      )!;
      const chosen = { ...sample, route: ['rampe', 'lindenau'] as const };
      const state = cargoReviewState(
        chosen,
        closed ? 'fertig' : 'arbeit',
        1,
        'rosenburg',
      );
      state.paused = false;
      return state;
    },
  }));
}
