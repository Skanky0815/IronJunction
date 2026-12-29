import { MaintenanceGauges } from './MaintenanceGauges';
import type { Vehicle } from '../../shared/types';
import { ownVehicle } from '../../simulation/prices';
import { MAINTENANCE, maintenanceDue } from '../../simulation/maintenance';
import { defectOf } from '../../simulation/locomotive-condition';
import type { VehicleProps } from './derive';
import { canService, SERVICE_DURATION } from '../../simulation/service';

export function repairLabel(v: Vehicle) {
  return maintenanceDue(v)
    ? `Wartung und Reparatur · ${MAINTENANCE.duration / 60} min`
    : `Reparieren · ${SERVICE_DURATION.repair} s`;
}

function ServiceButton({ ctx, vehicle, consist }: VehicleProps) {
  if (ctx.sel.automatic) return null;
  const kinds = [
    ...(defectOf(vehicle) === 'dry' ? (['water'] as const) : []),
    'deslag' as const,
    'repair' as const,
  ];
  const kind = kinds.find((action) => !canService(ctx.state, consist, action));
  if (!kind) return null;
  const labels = {
    water: `Wasser fassen · ${SERVICE_DURATION.water} s`,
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
  if (vehicle.kind !== 'locomotive' || !ownVehicle(vehicle) || vehicle.loan)
    return null;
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
