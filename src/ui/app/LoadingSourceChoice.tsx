import { canReleaseAssignment } from '../../simulation/cargo-release';
import { useState } from 'react';
import type { GameState } from '../../shared/types';
import { commodityName } from '../../shared/commodity-name';
import { industry } from '../../simulation/industries';
import {
  loadingSources,
  type LoadingSource,
} from '../../simulation/wagon-source';
import { tonnes } from '../economy/economy-view';
import { ChoiceList } from '../common/ChoiceList';
import { CommodityIcon } from '../common/CommodityIcon';
import '../economy/wagon-assignment.css';
import type { VehicleProps } from './derive';

type Props = Pick<VehicleProps, 'ctx' | 'vehicle'>;

const keyOf = (r: LoadingSource) => [r.from, r.commodity, r.to].join('|');

export function LoadingSourceChoice({ ctx, vehicle }: Props) {
  if (vehicle.kind !== 'wagon') return null;
  const order = ctx.state.orders.find((o) => o.id === vehicle.orderId);
  if (order && canReleaseAssignment(ctx.state, order))
    return (
      <button
        className="secondary full"
        onClick={() =>
          ctx.command({ type: 'releaseWagonAssignment', orderId: order.id })
        }
      >
        Zuweisung lösen
      </button>
    );
  const sources = loadingSources(ctx.state, vehicle);
  if (!sources.length) return null;
  return <SourceForm key={vehicle.id} {...{ ctx, vehicle, sources }} />;
}

function SourceForm({
  ctx,
  vehicle,
  sources,
}: Props & { sources: LoadingSource[] }) {
  const [key, setKey] = useState('');
  const source = sources.find((r) => keyOf(r) === key);
  return (
    <form
      className="wagon-assignment-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (!source) return;
        const { from, to, commodity } = source;
        ctx.command({
          type: 'assignWagonSource',
          vehicleId: vehicle.id,
          from,
          to,
          commodity,
        });
      }}
    >
      <SourceSelect state={ctx.state} {...{ sources, value: key, setKey }} />
      <button type="submit" className="primary compact" disabled={!source}>
        Auftrag zuweisen
      </button>
    </form>
  );
}

function SourceSelect({
  state,
  sources,
  value,
  setKey,
}: {
  state: GameState;
  sources: LoadingSource[];
  value: string;
  setKey: (key: string) => void;
}) {
  const choices = sources.map((r) => ({
    value: keyOf(r),
    content: <SourceLabel state={state} source={r} />,
  }));
  return (
    <ChoiceList
      label="Beladen bei …"
      placeholder="Betrieb und Abnehmer wählen"
      choices={choices}
      value={value}
      onChange={setKey}
    />
  );
}

function SourceLabel({
  state,
  source: { from, to, commodity, stock },
}: {
  state: GameState;
  source: LoadingSource;
}) {
  return (
    <span className="goods-choice">
      <CommodityIcon id={commodity} size={22} />
      <span>
        {industry(from, state).name} · {commodityName(commodity)}
        <small>
          Lager {tonnes(stock)} → {industry(to, state).name}
        </small>
      </span>
    </span>
  );
}
