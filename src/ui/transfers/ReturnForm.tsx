import { localName } from '../../simulation/level-services';
import type { Consist, GameState, TransferTrip } from '../../shared/types';
import { returnFormation } from '../../simulation/transfer-formation';
import { FormationMetrics } from './FormationMetrics';
import { FormationCost, FormationResult } from './FormationResult';
import type { AppCtx, VehicleProps } from '../app/derive';
import { vehiclesAt } from '../../simulation/neighbour-stock';
import { returnReason } from '../../simulation/transfer-return';
import { pickupDemand } from '../../simulation/transfer-pickup';
import { trainLabel } from '../../simulation/train-numbers';
import { boughtAt, withPurchases } from '../../simulation/purchase-pickup';
import { ReturnWagons, useChoice } from './ReturnWagons';
import { TransferConsist } from './TransferConsist';
import { ReturnSchedule } from './ReturnSchedule';
import { CoalPurchase } from './CoalPurchase';
import { LineForecast } from './LineForecast';

function wagonsHere(state: GameState, trip: TransferTrip) {
  return vehiclesAt(state, trip.neighbourId).filter(
    (v) => v.kind !== 'locomotive' || boughtAt(state, trip.neighbourId, v.id),
  );
}

function submitLabel(name: string, count: number) {
  return `Rückfahrt nach ${name} anmelden · ${count ? `${count} Wagen` : 'Lz'}`;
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

function ReturnReview({ report }: { report: Report }) {
  if (report.vehicles.length === 1) return null;
  return (
    <fieldset className="transfer-review" aria-label="Zugbildungsprüfung">
      <FormationMetrics report={report} />
      <FormationResult report={report} />
      <FormationCost report={report} />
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

export function ReturnPlan(p: VehicleProps & { trip: TransferTrip }) {
  const { trip } = p;
  const state = withPurchases(p.ctx.state, trip.neighbourId);
  const ctx = { ...p.ctx, state };
  const wagons = wagonsHere(ctx.state, trip);
  const choice = useChoice(wagons);
  const consist = {
    ...p.consist,
    vehicleIds: [trip.locomotiveId, ...choice.ids],
  };
  return (
    <>
      <TransferConsist {...p} ctx={ctx} consist={consist} choice={choice} />
      <section className="transfer-actions" aria-label="Übergabeprüfung">
        {trip.waitReason && <p role="status">{trip.waitReason}</p>}
        <ReturnSchedule state={ctx.state} trip={trip} />
        <CoalPurchase ctx={ctx} trip={trip} />
        <ReturnForm {...{ ctx, trip, consist, choice, wagons }} />
      </section>
    </>
  );
}

type ReturnProps = {
  ctx: AppCtx;
  trip: TransferTrip;
  consist: Consist;
  choice: ReturnType<typeof useChoice>;
  wagons: ReturnType<typeof wagonsHere>;
};

function ReturnForm({ ctx, trip, consist, choice, wagons }: ReturnProps) {
  const { ids, brakemen } = choice;
  const report = returnFormation(ctx.state, trip, ids, brakemen);
  const reason = returnReason(ctx.state, trip, ids);
  return (
    <form
      className="return-form"
      aria-label={`Rückfahrt ${trainLabel(trip.train)}`}
      onSubmit={(e) => {
        e.preventDefault();
        submitReturn(ctx, trip, ids, report);
      }}
    >
      <ReturnWagons wagons={wagons} {...choice} />
      <PickupButton ctx={ctx} trip={trip} />
      <ReturnReview report={report} />
      <LineForecast
        state={ctx.state}
        consist={consist}
        neighbourId={trip.neighbourId}
        inbound
      />
      <ReturnButton {...{ ctx, report, reason }} count={ids.length} />
      <RecallLocomotive {...{ ctx, trip }} count={ids.length} />
    </form>
  );
}

function RecallLocomotive({
  ctx,
  trip,
  count,
}: {
  ctx: AppCtx;
  trip: TransferTrip;
  count: number;
}) {
  if (!trip.draft || !count) return null;
  return (
    <button
      type="button"
      className="secondary"
      onClick={() =>
        submitReturn(ctx, trip, [], returnFormation(ctx.state, trip, []))
      }
    >
      Lok als Lz zurückholen
    </button>
  );
}

function ReturnButton(p: {
  ctx: AppCtx;
  count: number;
  report: Report;
  reason: ReturnType<typeof returnReason>;
}) {
  return (
    <>
      {p.reason && <p className="subtle">{p.reason}</p>}
      <button type="submit" className="primary" disabled={!!p.reason}>
        {submitLabel(localName(p.ctx.state), p.count)}
        {costLabel(p.report)}
      </button>
    </>
  );
}
