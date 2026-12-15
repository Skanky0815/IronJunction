import { SMOKEBOX_TRACK } from '../../simulation/service-spans';
import type { Vehicle } from '../../shared/types';
import { ownVehicle } from '../../simulation/prices';
import {
  MAINTENANCE,
  maintenanceDue,
  maintenanceLeft,
} from '../../simulation/maintenance';
import type { VehicleProps } from './derive';
import { canService, inDepot } from '../../simulation/service';
import { SERVICE_DURATION } from '../../simulation/service';
const de = (value: number) =>
  value.toLocaleString('de-DE', { maximumFractionDigits: 1 });

export function repairLabel(v: Vehicle) {
  return maintenanceDue(v)
    ? `Wartung und Reparatur · ${MAINTENANCE.duration / 60} min`
    : `Reparieren · ${SERVICE_DURATION.repair} s`;
}

function maintenanceText(v: Vehicle) {
  if (maintenanceDue(v))
    return 'Wartung fällig: Verschleiß dreifach, bis die Lok in der Werkstatt war.';
  const left = maintenanceLeft(v);
  return `In ${de(Math.max(0, left.hours))} h Fahrt oder ${de(Math.max(0, left.km))} km`;
}

export function WorkshopInfo({ ctx, vehicle, consist }: VehicleProps) {
  if (vehicle.kind !== 'locomotive' || !ownVehicle(vehicle)) return null;
  const available =
    !ctx.sel.automatic && !canService(ctx.state, consist, 'repair');
  return (
    <div data-guide-area="locomotive-maintenance" className="maintenance-spec">
      <dt>Nächste Wartung</dt>
      <dd>
        <span
          className={maintenanceDue(vehicle) ? 'warning' : ''}
          data-testid="workshop-info"
        >
          {maintenanceText(vehicle)}
        </span>
        {consist.service?.kind === 'repair' && (
          <span>
            {consist.status} · noch {Math.ceil(consist.service.remaining)} s
          </span>
        )}
        <SlagInfo ctx={ctx} vehicle={vehicle} consist={consist} />
        {available && (
          <RepairButton ctx={ctx} vehicle={vehicle} consist={consist} />
        )}
      </dd>
    </div>
  );
}

function SlagInfo({ ctx, vehicle, consist }: VehicleProps) {
  const available =
    !ctx.sel.automatic && !canService(ctx.state, consist, 'deslag');
  const slag = vehicle.slagKg ?? 0;
  const amount = slag < 1 ? Math.round(slag * 1000) + ' g' : de(slag) + ' kg';
  return (
    <>
      <span>Schlacke · {amount}</span>
      {consist.service?.kind === 'deslag' && (
        <span>
          Entschlacken · noch {Math.ceil(consist.service.remaining)} s
        </span>
      )}
      {available && (
        <button
          className="secondary"
          onClick={() =>
            ctx.command({
              type: 'service',
              consistId: consist.id,
              kind: 'deslag',
            })
          }
        >
          Entschlacken · {SERVICE_DURATION.deslag} s
        </button>
      )}
    </>
  );
}

function RepairButton({ ctx, vehicle, consist }: VehicleProps) {
  return (
    <button
      className="secondary"
      onClick={() =>
        ctx.command({ type: 'service', consistId: consist.id, kind: 'repair' })
      }
    >
      {inDepot(ctx.state, consist, SMOKEBOX_TRACK) ? 'Rauchkammer · ' : ''}
      {repairLabel(vehicle)}
    </button>
  );
}
