import { useState } from 'react';
import type {
  Consist,
  GameState,
  TransferTrip,
  Vehicle,
} from '../../shared/types';
import { returnFormation } from '../../simulation/transfer-formation';
import { FormationDetails } from './FormationDetails';
import { FormationCost, FormationResult } from './FormationResult';
import type { AppCtx } from '../app/derive';
import { vehiclesAt } from '../../simulation/neighbour-stock';
import { returnReason } from '../../simulation/transfer-return';
import { pickupDemand } from '../../simulation/transfer-pickup';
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
  const target = v.destination ? ` → ${v.destination}` : '';
  return (
    <label className="return-wagon">
      <input type="checkbox" checked={checked} onChange={onToggle} />
      {v.number} · {load}
      {target}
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

function PickupButton({ ctx, trip }: { ctx: AppCtx; trip: TransferTrip }) {
  if (!pickupDemand(ctx.state, trip.neighbourId)) return null;
  return (
    <button
      type="button"
      className="secondary"
      onClick={() =>
        ctx.command({
          type: 'requestPickupWagons',
          locomotiveId: trip.locomotiveId,
        })
      }
    >
      Wagen für offene Transporte bereitstellen
    </button>
  );
}

type Report = ReturnType<typeof returnFormation>;

function costLabel(report: Report) {
  const total = report.fine + report.crewCost;
  if (report.fine) return ` · trotz Verstößen −${total} M`;
  return total ? ` · −${total} M` : '';
}

function ReturnReview(p: {
  ctx: AppCtx;
  trip: TransferTrip;
  ids: string[];
  report: Report;
  brakemen: string[];
  setBrakemen: (ids: string[]) => void;
}) {
  if (!p.ids.length) return null;
  const consist = { vehicleIds: [p.trip.locomotiveId, ...p.ids] } as Consist;
  return (
    <fieldset className="transfer-review" aria-label="Zugbildungsprüfung">
      <legend>Zugbildung nach Falkenried</legend>
      <FormationDetails {...p} consist={consist} />
      <FormationResult report={p.report} />
      <FormationCost report={p.report} />
    </fieldset>
  );
}

function submitReturn(
  ctx: AppCtx,
  trip: TransferTrip,
  ids: string[],
  report: Report,
) {
  ctx.command({
    type: 'returnTransfer',
    locomotiveId: trip.locomotiveId,
    wagonIds: ids,
    formation: {
      key: report.key,
      brakemen: report.brakemen,
      acceptViolations: report.fine > 0,
    },
  });
}

export function ReturnForm({ ctx, trip }: { ctx: AppCtx; trip: TransferTrip }) {
  const wagons = wagonsHere(ctx.state, trip);
  const { ids, toggle } = useChoice(wagons);
  const [brakemen, setBrakemen] = useState<string[]>([]);
  const report = returnFormation(ctx.state, trip, ids, brakemen);
  const reason = returnReason(ctx.state, trip, ids);
  const submit = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    submitReturn(ctx, trip, ids, report);
  };
  return (
    <form
      className="return-form"
      aria-label={`Rückfahrt ${trainLabel(trip.train)}`}
      onSubmit={submit}
    >
      <WagonList wagons={wagons} ids={ids} toggle={toggle} />
      <PickupButton ctx={ctx} trip={trip} />
      <ReturnReview {...{ ctx, trip, ids, report, brakemen, setBrakemen }} />
      <ReturnForecast ctx={ctx} trip={trip} ids={ids} />
      {reason && <p className="subtle">{reason}</p>}
      <button type="submit" className="primary" disabled={!!reason}>
        {submitLabel(ids.length)}
        {costLabel(report)}
      </button>
    </form>
  );
}
