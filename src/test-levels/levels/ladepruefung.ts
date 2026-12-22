import { commodityName } from '../../shared/commodity-name';
import { cargoReviewCases, cargoReviewStages } from '../cargo-review-cases';
import { cargoReviewState } from '../cargo-review-state';
import type { TestLevel } from '../kit';

const BASE = 'ladepruefung';
const DEFAULT = 'smlru-schnittholz-saw-westhafen';

export function resolveLevel(id: string): TestLevel | undefined {
  const [base, key = DEFAULT, stage = 'start', orientation, ...rest] =
    id.split(':');
  if (
    base !== BASE ||
    rest.length ||
    (orientation && orientation !== 'gegenrichtung')
  )
    return;
  const c = cargoReviewCases().find((entry) => entry.key === key);
  const phase = cargoReviewStages.find((value) => value === stage);
  if (!c || !phase) return;
  return {
    id,
    title: {
      name: 'Ladeprüfung',
      kind: `${c.wagon.mark} · ${commodityName(c.commodity)} · ${phase}`,
    },
    build: () => cargoReviewState(c, phase, orientation ? -1 : 1),
  };
}

export const levels = (): TestLevel[] => [resolveLevel(BASE)!];
