import type { Consist, GameState } from '../../shared/types';
import { freightVanId } from '../../simulation/freight-fleet';
import { readyReason } from '../../simulation/freight';
import type { VehicleProps } from '../app/derive';

function pickupCandidate(state: GameState, c: Consist) {
  return (
    state.freight?.phase === 'waiting' &&
    !c.offstage &&
    !c.vehicleIds.includes(freightVanId(state)) &&
    c.vehicleIds.every((id) => state.vehicles[id].kind === 'wagon')
  );
}

export function PickupButton({ ctx, consist }: Omit<VehicleProps, 'vehicle'>) {
  if (!pickupCandidate(ctx.state, consist)) return null;
  const reason = readyReason(ctx.state, consist);
  return (
    <div className="pickup-request">
      <button
        className="primary full"
        disabled={!!reason}
        title={reason ?? 'Die Übergabelok holt diesen Zug ab'}
        onClick={() =>
          ctx.command({ type: 'readyFreight', consistId: consist.id })
        }
      >
        Zur Abholung melden
      </button>
      {reason && <small>{reason}</small>}
    </div>
  );
}
