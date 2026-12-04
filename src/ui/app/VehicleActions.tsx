import { ArrowDownUp, Link2, LockKeyhole, Square, Unlink } from 'lucide-react';
import type { RouteReservation } from '../../shared/types';
import type { VehicleProps } from './derive';
import { useShortcut } from '../keyboard/useShortcut';

function splitIndex({ vehicle, consist }: Omit<VehicleProps, 'ctx'>) {
  const index = consist.vehicleIds.indexOf(vehicle.id) + 1;
  return index < consist.vehicleIds.length
    ? index
    : consist.vehicleIds.length - 1;
}

function MoveActions({ ctx, consist }: Omit<VehicleProps, 'vehicle'>) {
  const { automatic, handling, reservation } = ctx.sel;
  const shortcut = useShortcut('reverse', 'Richtung wechseln');
  return (
    <>
      <button
        {...shortcut.props}
        title={shortcut.title}
        className="secondary"
        disabled={
          automatic ||
          handling ||
          consist.target !== null ||
          !!reservation ||
          !!consist.service
        }
        onClick={() => ctx.command({ type: 'reverse', consistId: consist.id })}
      >
        <ArrowDownUp size={15} />
        Richtung wechseln
      </button>
      <StopButton ctx={ctx} consist={consist} />
    </>
  );
}

function StopButton({ ctx, consist }: Omit<VehicleProps, 'vehicle'>) {
  const { automatic, reservation } = ctx.sel;
  const shortcut = useShortcut('stop', 'Anhalten');
  return (
    <button
      {...shortcut.props}
      title={shortcut.title}
      className="secondary"
      disabled={
        automatic ||
        (!consist.quarry && !consist.journey && reservation?.phase !== 'active')
      }
      onClick={() => ctx.command({ type: 'stop', consistId: consist.id })}
    >
      <Square size={12} />
      {consist.target !== null ? 'Anhalten' : 'Fahrauftrag abbrechen'}
    </button>
  );
}

function CoupleButton({ ctx, consist }: Omit<VehicleProps, 'vehicle'>) {
  const { powered, automatic, handling, reservation } = ctx.sel;
  const shortcut = useShortcut('couple', 'Ankuppeln');
  return (
    <button
      {...shortcut.props}
      title={shortcut.title}
      className="secondary"
      disabled={
        !powered ||
        automatic ||
        handling ||
        consist.target !== null ||
        !!reservation ||
        !!consist.service
      }
      onClick={() => ctx.command({ type: 'couple', consistId: consist.id })}
    >
      <Link2 size={15} />
      Ankuppeln
    </button>
  );
}

function SplitButton({ ctx, vehicle, consist }: VehicleProps) {
  const { automatic, handling, reservation } = ctx.sel;
  return (
    <button
      className="secondary"
      disabled={
        consist.vehicleIds.length < 2 ||
        automatic ||
        handling ||
        consist.target !== null ||
        !!reservation
      }
      onClick={() =>
        ctx.command({
          type: 'split',
          consistId: consist.id,
          after: splitIndex({ vehicle, consist }),
        })
      }
    >
      <Unlink size={15} />
      Abkuppeln
    </button>
  );
}

function ReservationText({ reservation }: { reservation: RouteReservation }) {
  return (
    <>
      <b>
        {reservation.released
          ? `${reservation.id} aufgelöst · Restfahrweg gesichert`
          : `${reservation.id} festgelegt`}
      </b>
      <small>
        {reservation.sections.length} Gleisabschnitte ·{' '}
        {reservation.switches.map((l) => l.switchId).join(' · ') ||
          'ohne Weichen'}
        {reservation.crossings.length > 0 &&
          ` · ${reservation.crossings.map((l) => l.crossingId).join(' · ')}`}
      </small>
    </>
  );
}

function ReservationSummary({ ctx }: Pick<VehicleProps, 'ctx'>) {
  const { reservation } = ctx.sel;
  return (
    <div className="route-summary" data-testid="reservation-status">
      <LockKeyhole size={14} />
      <span>
        {reservation ? (
          <ReservationText reservation={reservation} />
        ) : (
          <>
            <b>Keine Fahrstraße festgelegt</b>
            <small>Reservierung erfolgt vor der Abfahrt</small>
          </>
        )}
      </span>
    </div>
  );
}

export function VehicleActions(props: VehicleProps) {
  if (props.vehicle.kind !== 'locomotive')
    return (
      <div className="action-grid">
        <CoupleButton ctx={props.ctx} consist={props.consist} />
        <SplitButton {...props} />
      </div>
    );
  return (
    <>
      <div className="action-grid">
        <MoveActions ctx={props.ctx} consist={props.consist} />
        <CoupleButton ctx={props.ctx} consist={props.consist} />
        <SplitButton {...props} />
      </div>
      <ReservationSummary ctx={props.ctx} />
    </>
  );
}
