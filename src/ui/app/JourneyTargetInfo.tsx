import { Flag, Hand } from 'lucide-react';
import {
  journeyTarget,
  journeyTargetDetail,
  journeyTargetTitle,
} from '../../simulation/journey-target';
import type { VehicleProps } from './derive';

type Props = Omit<VehicleProps, 'vehicle'>;

export function JourneyTargetInfo({ ctx, consist }: Props) {
  const target = journeyTarget(ctx.state, consist);
  return (
    <div
      className={`journey-target ${target ? 'active' : ''}`}
      data-testid="journey-target"
      data-target-kind={target?.kind ?? 'none'}
    >
      <span className="status-symbol">
        <Flag size={14} />
      </span>
      <span>
        <b>{journeyTargetTitle(target)}</b>
        {target && <small>{journeyTargetDetail(target)}</small>}
        {target?.waitingSignal && (
          <small className="journey-wait" data-testid="journey-wait">
            <Hand size={11} />
            Zwischenhalt vor Signal {target.waitingSignal} · Fahrtziel bleibt
            bestehen
          </small>
        )}
      </span>
    </div>
  );
}
