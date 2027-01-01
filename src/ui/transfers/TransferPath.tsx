import type { Consist, GameState } from '../../shared/types';
import { isDistributor } from '../../levels/regions';
import { deliveryPath } from '../../simulation/region-transfer';
import { wagonGroups } from '../../simulation/transfer-book';
import { nextStop, VISIT_ENGINE } from '../../simulation/collection-plan';
import { industry } from '../../simulation/industries';

export function TransferPath({
  state: s,
  consist: c,
  first,
}: {
  state: GameState;
  consist: Consist;
  first: string;
}) {
  const next = nextStop(s);
  if (next && c.vehicleIds.includes(VISIT_ENGINE))
    return (
      <p>
        Weiterfahrt nach {industry(next, s).name} ·{' '}
        {s.region!.dispatch!.visit!.through.length} Durchgangswagen
      </p>
    );
  if (!isDistributor(s)) return null;
  const path = deliveryPath(s, c.vehicleIds, first);
  if (!path) return <p>Kein gemeinsamer Laufweg über diese Ausfahrt.</p>;
  const stops = wagonGroups(s, c.vehicleIds, path);
  return (
    <p>
      Laufweg ·{' '}
      {stops
        .map((x) => x.name + (x.count ? ' (−' + x.count + ')' : ''))
        .join(' → ')}
    </p>
  );
}
