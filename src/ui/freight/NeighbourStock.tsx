import { useState } from 'react';
import type { NeighbourWagonRequest } from '../../shared/types';
import { industry } from '../../simulation/industries';
import {
  readyStock,
  stockTransferReason,
} from '../../simulation/neighbour-stock-dispatch';
import { deliveryRoute } from '../../simulation/delivery-route';
import { pendingPurchases } from '../../simulation/procurement';
import type { AppCtx } from '../app/derive';
import { LoadIcon } from '../common/WagonGoods';
import { commodityName } from '../../shared/commodity-name';
import { tonnes } from '../ledger/format';

type Props = { ctx: AppCtx; neighbourId: NeighbourWagonRequest['neighbourId'] };
type Ready = ReturnType<typeof readyStock>[number];

function groups(wagons: Ready[]) {
  const loaded = [
    ...new Set(wagons.map((w) => w.destination).filter((id) => id !== null)),
  ];
  return [...loaded, null]
    .map((destination) => ({
      destination,
      wagons: wagons.filter((w) => w.destination === destination),
    }))
    .filter((group) => group.wagons.length);
}

function WagonChoice(p: { wagon: Ready; checked: boolean; toggle(): void }) {
  const { vehicle, track } = p.wagon;
  return (
    <label className="neighbour-stock-wagon">
      <input type="checkbox" checked={p.checked} onChange={p.toggle} />
      <span>
        {vehicle.number} · {track}
        {vehicle.load > 0 && (
          <>
            {' · '}
            <LoadIcon vehicle={vehicle} /> {tonnes(vehicle.load)}{' '}
            {commodityName(vehicle.cargo)}
          </>
        )}
      </span>
    </label>
  );
}

function useStockChoice(wagons: Ready[]) {
  const [changed, setChanged] = useState<Record<string, boolean>>({});
  const checked = (w: Ready) => changed[w.vehicle.id] ?? w.destination !== null;
  return {
    checked,
    ids: wagons.filter(checked).map((w) => w.vehicle.id),
    toggle: (w: Ready) =>
      setChanged((c) => ({ ...c, [w.vehicle.id]: !checked(w) })),
    reset: () => setChanged({}),
  };
}

function RequestButton(p: Props & { ids: string[]; done(): void }) {
  const { ctx, neighbourId, ids } = p;
  const reason = ids.length
    ? stockTransferReason(ctx.state, neighbourId, ids)
    : null;
  function send() {
    ctx.command({ type: 'requestStockTransfer', neighbourId, wagonIds: ids });
    p.done();
  }
  return (
    <>
      <button
        className="primary compact"
        disabled={!ids.length || !!reason}
        onClick={send}
      >
        {ids.length
          ? `Übergabe mit ${ids.length} Wagen anfordern`
          : 'Wagen auswählen'}
      </button>
      {reason && <p className="subtle">{reason}</p>}
    </>
  );
}

type GroupProps = {
  ctx: AppCtx;
  group: ReturnType<typeof groups>[number];
  choice: ReturnType<typeof useStockChoice>;
};

function StockGroup({ ctx, group, choice }: GroupProps) {
  const { destination, wagons } = group;
  return (
    <div>
      <small>
        {destination
          ? `Für ${industry(destination, ctx.state).name}`
          : 'Leerwagen'}
      </small>
      {wagons.map((w) => (
        <WagonChoice
          key={w.vehicle.id}
          wagon={w}
          checked={choice.checked(w)}
          toggle={() => choice.toggle(w)}
        />
      ))}
    </div>
  );
}

function BoughtHint({ ctx, neighbourId }: Props) {
  const count = pendingPurchases(ctx.state).length;
  if (!count || deliveryRoute(ctx.state)?.pickup !== neighbourId) return null;
  return (
    <p className="subtle">
      {count === 1
        ? '1 gekauftes Fahrzeug fährt'
        : `${count} gekaufte Fahrzeuge fahren`}{' '}
      mit, soweit Zuglänge und Bremsen reichen.
    </p>
  );
}

export function NeighbourStock({ ctx, neighbourId }: Props) {
  const sorted = groups(readyStock(ctx.state, neighbourId));
  const choice = useStockChoice(sorted.flatMap((group) => group.wagons));
  if (!sorted.length) return null;
  return (
    <section className="neighbour-stock" aria-label="Bereitstehende Wagen">
      <strong>Bereitstehende Wagen</strong>
      {sorted.map((group) => (
        <StockGroup
          key={group.destination ?? 'leer'}
          {...{ ctx, group, choice }}
        />
      ))}
      <BoughtHint {...{ ctx, neighbourId }} />
      <RequestButton
        {...{ ctx, neighbourId }}
        ids={choice.ids}
        done={choice.reset}
      />
    </section>
  );
}
