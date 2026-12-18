import { MaintenanceGauges } from './MaintenanceGauges';
import type { Vehicle } from '../../shared/types';
import { ownVehicle } from '../../simulation/prices';
import { MAINTENANCE, maintenanceDue } from '../../simulation/maintenance';
import type { VehicleProps } from './derive';
import { canService, SERVICE_DURATION } from '../../simulation/service';

export function repairLabel(v: Vehicle) {
  return maintenanceDue(v)
    ? `Wartung und Reparatur · ${MAINTENANCE.duration / 60} min`
    : `Reparieren · ${SERVICE_DURATION.repair} s`;
}

function ServiceButton({ ctx, vehicle, consist }: VehicleProps) {
  if (ctx.sel.automatic) return null;
  const kind = (['deslag', 'repair'] as const).find(
    (action) => !canService(ctx.state, consist, action),
  );
  if (!kind) return null;
  const labels = {
    deslag: `Entschlacken · ${SERVICE_DURATION.deslag} s`,
    repair: repairLabel(vehicle),
  };
  return (
    <button
      className="secondary"
      onClick={() =>
        ctx.command({ type: 'service', consistId: consist.id, kind })
      }
    >
      {labels[kind]}
    </button>
  );
}

export function WorkshopInfo(props: VehicleProps) {
  const { vehicle, consist } = props;
  if (vehicle.kind !== 'locomotive' || !ownVehicle(vehicle)) return null;
  return (
    <div data-guide-area="locomotive-maintenance" className="maintenance-spec">
      <dt>Nächste Wartung</dt>
      <dd>
        <MaintenanceGauges vehicle={vehicle} service={consist.service} />
        <ServiceButton {...props} />
      </dd>
    </div>
  );
}
