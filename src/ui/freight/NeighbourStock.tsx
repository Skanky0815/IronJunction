import { useState } from 'react';
import type { NeighbourWagonRequest } from '../../shared/types';
import { industry } from '../../simulation/industries';
import {
  collectionReady,
  stockTransferReason,
  transferChoice,
} from '../../simulation/neighbour-stock-dispatch';
import { freightOrigin } from '../../simulation/freight-direction';
import { trainLabel } from '../../simulation/train-numbers';
import { serviceTrain } from '../../simulation/train-services';
import { wagonClass } from '../../simulation/wagon-classes';
import type { AppCtx } from '../app/derive';
import { LoadIcon } from '../common/WagonGoods';
import { commodityName } from '../../shared/commodity-name';
import { tonnes } from '../ledger/format';

type Props = { ctx: AppCtx; neighbourId: NeighbourWagonRequest['neighbourId'] };
type Ready = ReturnType<typeof transferChoice>[number];
type Group = { title: string; wagons: Ready[] };

function groups({ ctx, neighbourId }: Props): Group[] {
  const wagons = transferChoice(ctx.state, neighbourId);
  const stock = wagons.filter((w) => w.source === 'stock');
  const loaded = [
    ...new Set(stock.flatMap((w) => (w.destination ? [w.destination] : []))),
  ];
  return [
    ...loaded.map((id) => ({
      title: `Für ${industry(id, ctx.state).name}`,
      wagons: stock.filter((w) => w.destination === id),
    })),
    { title: 'Leerwagen', wagons: stock.filter((w) => !w.destination) },
    { title: 'Gekauft', wagons: wagons.filter((w) => w.source === 'purchase') },
    {
      title: 'Auf Wunsch für offene Transporte',
      wagons: wagons.filter((w) => w.source === 'provided'),
    },
  ].filter((group) => group.wagons.length);
}

function vehicleText({ source, vehicle, track }: Ready) {
  if (source !== 'provided') return [vehicle.number, track];
  return [wagonClass(vehicle.model)?.mark];
}

function WagonChoice(p: {
  ctx: AppCtx;
  wagon: Ready;
  checked: boolean;
  toggle(): void;
}) {
  const { vehicle, destination, source } = p.wagon;
  return (
    <label className="neighbour-stock-wagon">
      <input type="checkbox" checked={p.checked} onChange={p.toggle} />
      <span>
        {vehicleText(p.wagon).filter(Boolean).join(' · ')}
        {source === 'provided' && !vehicle.load && ' · leer'}
        {vehicle.load > 0 && (
          <>
            {' · '}
            <LoadIcon vehicle={vehicle} /> {tonnes(vehicle.load)}{' '}
            {commodityName(vehicle.cargo)}
          </>
        )}
        {source === 'provided' &&
          destination &&
          ` für ${industry(destination, p.ctx.state).name}`}
      </span>
    </label>
  );
}

function wanted(w: Ready) {
  return (
    w.source === 'purchase' || (w.source === 'stock' && w.destination !== null)
  );
}

function useStockChoice(wagons: Ready[]) {
  const [changed, setChanged] = useState<Record<string, boolean>>({});
  const checked = (w: Ready) => changed[w.id] ?? wanted(w);
  return {
    checked,
    ids: wagons.filter(checked).map((w) => w.id),
    toggle: (w: Ready) => setChanged((c) => ({ ...c, [w.id]: !checked(w) })),
    reset: () => setChanged({}),
    clear: () =>
      setChanged(Object.fromEntries(wagons.map((w) => [w.id, false]))),
  };
}

function requestLabel(count: number, collect: boolean) {
  if (count === 1) return 'Übergabe mit 1 Fahrzeug anfordern';
  if (count) return `Übergabe mit ${count} Fahrzeugen anfordern`;
  return collect ? 'Übergabe zum Abholen anfordern' : 'Fahrzeuge auswählen';
}

function RequestButton(p: Props & { ids: string[]; done(): void }) {
  const { ctx, neighbourId, ids } = p;
  const collect = !ids.length && collectionReady(ctx.state, neighbourId);
  const possible = ids.length > 0 || collect;
  const reason = possible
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
        disabled={!possible || !!reason}
        onClick={send}
      >
        {requestLabel(ids.length, collect)}
      </button>
      {reason && <p className="subtle">{reason}</p>}
    </>
  );
}

function StockGroup(p: {
  ctx: AppCtx;
  group: Group;
  choice: ReturnType<typeof useStockChoice>;
}) {
  return (
    <div>
      <small>{p.group.title}</small>
      {p.group.wagons.map((w) => (
        <WagonChoice
          key={w.id}
          ctx={p.ctx}
          wagon={w}
          checked={p.choice.checked(w)}
          toggle={() => p.choice.toggle(w)}
        />
      ))}
    </div>
  );
}

function RunningTransfer({ ctx, neighbourId }: Props) {
  const f = ctx.state.freight;
  if (!f || f.phase === 'complete' || freightOrigin(ctx.state) !== neighbourId)
    return null;
  const train = trainLabel(serviceTrain(ctx.state, 'freight'));
  return <b>{train ? `${train} unterwegs` : 'Angefordert'}</b>;
}

export function NeighbourStock({ ctx, neighbourId }: Props) {
  const sorted = groups({ ctx, neighbourId });
  const choice = useStockChoice(sorted.flatMap((group) => group.wagons));
  return (
    <section className="neighbour-stock" aria-label="Bereitstehende Wagen">
      <strong>Bereitstehende Wagen</strong>
      <RunningTransfer {...{ ctx, neighbourId }} />
      {!sorted.length && <p className="subtle">Zurzeit keine.</p>}
      {sorted.map((group) => (
        <StockGroup key={group.title} {...{ ctx, group, choice }} />
      ))}
      {choice.ids.length > 0 && (
        <button className="secondary compact" onClick={choice.clear}>
          Auswahl aufheben
        </button>
      )}
      <RequestButton
        {...{ ctx, neighbourId }}
        ids={choice.ids}
        done={choice.reset}
      />
    </section>
  );
}
