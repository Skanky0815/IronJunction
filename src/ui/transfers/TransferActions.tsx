import { districtDuty, returnNumber } from '../../simulation/district-duty';
import { TransferPath } from './TransferPath';
import { isDistributor } from '../../levels/regions';
import { nextStop, VISIT_ENGINE } from '../../simulation/collection-plan';
import { useState } from 'react';
import type { AppCtx, VehicleProps } from '../app/derive';
import type { TransferTrip } from '../../shared/types';
import { useBrakeCrew } from './BrakeCrew';
import { TransferConsist } from './TransferConsist';
import { FormationReview } from './FormationReview';
import { neighbourStations } from '../../simulation/neighbour-stock';
import { openTrip } from '../../simulation/transfer-depart';
import { transferDraft } from '../../simulation/transfer-drafts';
import { OutwardSchedule, ReturnSchedule } from './ReturnSchedule';
import { WagonNotePanel } from './WagonNotePanel';
import { TransferDraftForm } from './TransferDraftForm';
import { tripText } from './trip-text';

type TripProps = { ctx: AppCtx; trip: TransferTrip; review: () => void };
function TripStatus({ ctx, trip, review }: TripProps) {
  return (
    <>
      <p role="status">{tripText(ctx.state, trip)}</p>
      <OutwardSchedule state={ctx.state} trip={trip} />
      <ReturnSchedule state={ctx.state} trip={trip} />
      {trip.phase === 'ordered' && (
        <div className="button-row">
          <button className="secondary" onClick={review}>
            Zugbildung erneut prüfen
          </button>
          <button
            className="danger transfer-cancel"
            onClick={() => cancel(ctx, trip)}
          >
            {trip.train.category === 'Dg' ? 'Dg' : 'Übergabe'} abmelden
          </button>
        </div>
      )}
    </>
  );
}

type DestinationProps = {
  ctx: AppCtx;
  home?: string;
  value: string;
  change: (id: string) => void;
};
function stationsFor(ctx: AppCtx, home?: string) {
  return neighbourStations(ctx.state.network).filter(
    (station) => !home || station.id === home,
  );
}

function DestinationChoice({ ctx, home, value, change }: DestinationProps) {
  return (
    <fieldset className="transfer-destination">
      <legend>
        {isDistributor(ctx.state) ? 'Erste Station' : 'Zielbahnhof'}
      </legend>
      {stationsFor(ctx, home).map((station) => (
        <label
          key={station.id}
          className={value === station.id ? 'is-selected' : undefined}
        >
          <input
            type="radio"
            name="transfer-destination"
            aria-label={station.name}
            value={station.id}
            checked={value === station.id}
            onChange={() => change(station.id)}
          />
          {station.name}
        </label>
      ))}
    </fieldset>
  );
}

export function TransferActions(props: VehicleProps) {
  const { ctx, vehicle, consist } = props;
  const { trip, destination, setDestination } = useDestination(ctx, vehicle.id);
  const crew = useBrakeCrew(trip?.formation.brakemen);
  const [review, setReview] = useState(false);
  const neighbourId = trip?.neighbourId ?? destination;
  const plan = { trip, neighbourId, destination, setDestination };
  const active = neighbourId && (!trip || review);
  return (
    <>
      <TransferConsist {...props} crew={active ? crew : undefined} />
      <section className="transfer-actions" aria-label="Übergabeprüfung">
        {neighbourId && ctx.state.interlockingMode === 'manual' && (
          <WagonNotePanel {...{ ctx, consist, neighbourId, trip }} />
        )}
        {trip && !review ? (
          <TripStatus ctx={ctx} trip={trip} review={() => setReview(true)} />
        ) : (
          <TransferReview {...props} {...plan} brakemen={crew.brakemen} />
        )}
      </section>
    </>
  );
}

type ReviewProps = VehicleProps & {
  brakemen: string[];
  trip: TransferTrip | null;
  neighbourId: string;
  destination: string;
  setDestination: (id: string) => void;
};

function TransferReview(props: ReviewProps) {
  const { ctx, consist, trip, neighbourId } = props;
  const duty = districtDuty(ctx.state, props.vehicle.id);
  return (
    <>
      {duty ? (
        <p>
          <b>Dg {returnNumber(ctx.state, duty)}</b> ·{' '}
          {duty.calls
            .toReversed()
            .map((c) => c.name)
            .join(' → ')}
        </p>
      ) : (
        !trip && <TransferPlanning {...props} />
      )}
      {!duty && neighbourId && (
        <TransferPath state={ctx.state} consist={consist} first={neighbourId} />
      )}
      {neighbourId && (
        <FormationReview
          {...props}
          onClose={() => ctx.ui.panels.setServiceDialog(null)}
        />
      )}
    </>
  );
}

function TransferPlanning({
  ctx,
  vehicle,
  neighbourId,
  destination,
  setDestination,
}: ReviewProps) {
  return (
    <>
      <DestinationChoice
        ctx={ctx}
        home={vehicle.id === VISIT_ENGINE ? nextStop(ctx.state) : vehicle.loan}
        value={destination}
        change={setDestination}
      />
      {neighbourId &&
        vehicle.id !== VISIT_ENGINE &&
        !vehicle.loan &&
        drafting(ctx, neighbourId) && (
          <TransferDraftForm
            {...{ ctx, neighbourId }}
            locomotiveId={vehicle.id}
          />
        )}
    </>
  );
}

function drafting({ state }: AppCtx, neighbourId: string) {
  return (
    state.interlockingMode === 'manual' && state.linked?.partner !== neighbourId
  );
}

function cancel(ctx: AppCtx, trip: TransferTrip) {
  ctx.command({ type: 'cancelTransfer', locomotiveId: trip.locomotiveId });
  ctx.ui.panels.setServiceDialog(null);
}

function useDestination(ctx: AppCtx, locomotiveId: string) {
  const trip = openTrip(ctx.state, locomotiveId);
  const [destination, setDestination] = useState(
    () =>
      (locomotiveId === VISIT_ENGINE ? nextStop(ctx.state) : undefined) ??
      districtDuty(ctx.state, locomotiveId)?.calls.at(-2)?.station ??
      ctx.state.vehicles[locomotiveId]?.loan ??
      transferDraft(ctx.state, locomotiveId)?.neighbourId ??
      neighbourStations(ctx.state.network)[0]?.id ??
      '',
  );
  return { trip, destination, setDestination };
}
