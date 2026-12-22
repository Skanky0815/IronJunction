import { CommodityIcon } from '../common/CommodityIcon';
import { purchaseBunkers } from '../../simulation/coal-bunkers';
import { useState } from 'react';
import type { TransferTrip, Vehicle, IndustryId } from '../../shared/types';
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

type CoalProps = Props & { v: Vehicle; target: IndustryId };
function CoalWagon({ ctx, trip, v, target }: CoalProps) {
  const limit = coalLimit(ctx.state, trip, v, target);
  const [amount, setAmount] = useState(limit);
  const reason = coalPurchaseReason(ctx.state, trip, v.id, amount, target);
  const buy = () =>
    ctx.command({
      type: 'buyNeighbourCoal',
      locomotiveId: trip.locomotiveId,
      vehicleId: v.id,
      amount,
      target,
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
  const bunkers = purchaseBunkers(ctx.state, trip.neighbourId);
  const [chosen, select] = useState<string>();
  const target = bunkers.find((b) => b.id === chosen) ?? bunkers[0];
  const wagons = coalWagons(ctx.state, trip);
  if (!target || !wagons.length) return null;
  return (
    <section className="coal-purchase" aria-label="Kohle kaufen">
      <h4>
        <CommodityIcon id="Kohle" />
        Kohle für das Bw · {mark(COAL_PRICE.pit, 0)} je t
      </h4>
      <BunkerChoice {...{ bunkers, target, select }} />
      {wagons.map((v) => (
        <CoalWagon
          key={target.id + ':' + v.id}
          {...{ ctx, trip, v }}
          target={target.id}
        />
      ))}
    </section>
  );
}

function BunkerChoice({
  bunkers,
  target,
  select,
}: {
  bunkers: ReturnType<typeof purchaseBunkers>;
  target: { id: IndustryId };
  select: (id: string) => void;
}) {
  if (bunkers.length < 2) return null;
  return (
    <label>
      Zielbansen
      <select value={target.id} onChange={(e) => select(e.target.value)}>
        {bunkers.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </select>
    </label>
  );
}
