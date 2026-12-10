import { useState } from 'react';
import type { TransferTrip, Vehicle } from '../../shared/types';
import type { AppCtx } from '../app/derive';
import {
  coalLimit,
  coalPurchaseReason,
  coalWagons,
} from '../../simulation/neighbour-coal';
import { COAL_PRICE } from '../../simulation/prices';
import { mark } from '../ledger/format';

type Props = { ctx: AppCtx; trip: TransferTrip };

function AmountInput(p: {
  v: Vehicle;
  limit: number;
  amount: number;
  setAmount: (n: number) => void;
}) {
  return (
    <label>
      {p.v.number}
      <input
        type="number"
        min={1}
        max={p.limit}
        step={1}
        value={p.amount}
        aria-label={`Kohle für ${p.v.number} in t`}
        onChange={(e) => p.setAmount(Number(e.target.value))}
      />
      t
    </label>
  );
}

function CoalWagon({ ctx, trip, v }: Props & { v: Vehicle }) {
  const limit = coalLimit(ctx.state, trip, v);
  const [amount, setAmount] = useState(limit);
  const reason = coalPurchaseReason(ctx.state, trip, v.id, amount);
  const buy = () =>
    ctx.command({
      type: 'buyNeighbourCoal',
      locomotiveId: trip.locomotiveId,
      vehicleId: v.id,
      amount,
    });
  return (
    <div className="coal-purchase-row">
      <AmountInput {...{ v, limit, amount, setAmount }} />
      <button
        type="button"
        className="secondary"
        disabled={!!reason}
        title={reason ?? undefined}
        onClick={buy}
      >
        Kohle laden · {mark(amount * COAL_PRICE.pit, 0)}
      </button>
    </div>
  );
}

export function CoalPurchase({ ctx, trip }: Props) {
  const wagons = coalWagons(ctx.state, trip);
  if (!wagons.length) return null;
  return (
    <section className="coal-purchase" aria-label="Kohle kaufen">
      <h4>Kohle für das Bw · {mark(COAL_PRICE.pit, 0)} je t</h4>
      {wagons.map((v) => (
        <CoalWagon key={v.id} ctx={ctx} trip={trip} v={v} />
      ))}
    </section>
  );
}
