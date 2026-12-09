import { useState } from 'react';
import type { GameState, TransferTrip, Vehicle } from '../../shared/types';
import type { AppCtx } from '../app/derive';
import { vehiclesAt } from '../../simulation/neighbour-stock';
import { returnReason } from '../../simulation/transfer-return';
import { trainLabel } from '../../simulation/train-numbers';
import { tonnes } from '../ledger/format';
import { LineForecast } from './LineForecast';

function wagonsHere(state: GameState, trip: TransferTrip) {
  return vehiclesAt(state, trip.neighbourId).filter(
    (v) => v.kind !== 'locomotive',
  );
}

function WagonChoice({
  v,
  checked,
  onToggle,
}: {
  v: Vehicle;
  checked: boolean;
  onToggle: () => void;
}) {
  const load = v.load > 1e-6 ? `${tonnes(v.load)} ${v.cargo}` : 'leer';
  return (
    <label className="return-wagon">
      <input type="checkbox" checked={checked} onChange={onToggle} />
      {v.number} · {load}
    </label>
  );
}

function useChoice(wagons: Vehicle[]) {
  const [chosen, setChosen] = useState(() =>
    wagons.filter((v) => v.load > 1e-6).map((v) => v.id),
  );
  const toggle = (id: string) =>
    setChosen((list) =>
      list.includes(id) ? list.filter((x) => x !== id) : [...list, id],
    );
  return {
    ids: chosen.filter((id) => wagons.some((v) => v.id === id)),
    toggle,
  };
}

function WagonList({
  wagons,
  ids,
  toggle,
}: {
  wagons: Vehicle[];
  ids: string[];
  toggle: (id: string) => void;
}) {
  return wagons.map((v) => (
    <WagonChoice
      key={v.id}
      v={v}
      checked={ids.includes(v.id)}
      onToggle={() => toggle(v.id)}
    />
  ));
}

function submitLabel(count: number) {
  return `Rückfahrt nach Falkenried anmelden · ${count ? `${count} Wagen` : 'Lz'}`;
}

function ReturnForecast(p: { ctx: AppCtx; trip: TransferTrip; ids: string[] }) {
  const c = p.ctx.state.consists.find((x) => x.id === p.trip.consistId);
  if (!c) return null;
  return (
    <LineForecast
      state={p.ctx.state}
      consist={{ ...c, vehicleIds: [p.trip.locomotiveId, ...p.ids] }}
      portalId={p.trip.portalId}
      inbound
    />
  );
}

export function ReturnForm({ ctx, trip }: { ctx: AppCtx; trip: TransferTrip }) {
  const wagons = wagonsHere(ctx.state, trip);
  const { ids, toggle } = useChoice(wagons);
  const reason = returnReason(ctx.state, trip, ids);
  const submit = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    ctx.command({
      type: 'returnTransfer',
      locomotiveId: trip.locomotiveId,
      wagonIds: ids,
    });
  };
  return (
    <form
      className="return-form"
      aria-label={`Rückfahrt ${trainLabel(trip.train)}`}
      onSubmit={submit}
    >
      <WagonList wagons={wagons} ids={ids} toggle={toggle} />
      <ReturnForecast ctx={ctx} trip={trip} ids={ids} />
      {reason && <p className="subtle">{reason}</p>}
      <button type="submit" className="primary" disabled={!!reason}>
        {submitLabel(ids.length)}
      </button>
    </form>
  );
}
