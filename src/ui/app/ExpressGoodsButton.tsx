import { expressLabel } from '../../simulation/express-goods';
import { PackagePlus } from 'lucide-react';
import type { VehicleProps } from './derive';
import { expressGoodsAttachReason } from '../../simulation/express-goods-attach';

export function ExpressGoodsButton({ ctx, consist }: VehicleProps) {
  const g = ctx.state.expressGoods;
  if (!g || !consist.vehicleIds.includes(g.vehicleId)) return null;
  if (g.phase !== 'detached') return null;
  const reason = expressGoodsAttachReason(ctx.state, consist);
  return (
    <button
      className="primary full"
      disabled={!!reason}
      title={reason ?? undefined}
      onClick={() =>
        ctx.command({ type: 'attachExpressGoods', consistId: consist.id })
      }
    >
      <PackagePlus size={16} aria-hidden="true" />
      Dem {expressLabel(ctx.state)} beistellen
    </button>
  );
}
