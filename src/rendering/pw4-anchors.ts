import { baggageStep, PW4_ENTRY_X } from '../shared/baggage-steps';
import { point, type Vec3 } from './modular/assembly';
import { PW4 as P } from './pw4-spec';
export function pw4Anchors(pivot = P.bogie): Record<string, Vec3> {
  return Object.fromEntries(
    [-1, 1].flatMap((e) => [
      [`coupling:${e}`, point(e * (P.length / 2 - 0.2), 0, 1.04)],
      [`couplingTrigger:${e}`, point((e * P.length) / 2, 0, 1.04)],
      [`tail:round:${e}`, point(e * (P.length / 2 - 0.12), -e * 0.875, 1.1)],
      [`shunter:${e}`, baggageStep('pw4', e)!],
      [`gangway:${e}`, point(e * (P.end + 0.05), 0, 1.34)],
      [`bogie:${e}`, point(e * pivot, 0, 1.08)],
      ...[-1, 1].flatMap((s) => [
        [
          `tail:${e}:${s}`,
          point(e * (P.end + 0.065), s * (P.endHalfWidth - 0.06), 3.27),
        ],
        [`buffer:${e}:${s}`, point((e * P.length) / 2, s * 0.875, 1.04)],
        [`boarding:${e}:${s}`, point(e * PW4_ENTRY_X, s * 1.19, P.floor)],
      ]),
    ]),
  );
}
