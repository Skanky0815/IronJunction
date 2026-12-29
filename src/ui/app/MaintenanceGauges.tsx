import type { Consist, Vehicle } from '../../shared/types';
import { maintenanceDue, maintenanceLeft } from '../../simulation/maintenance';
import {
  SLAG_LIMITS,
  SMOKEBOX_LIMITS,
} from '../../simulation/locomotive-condition';
import { SERVICE_DURATION } from '../../simulation/service';

const de = (value: number) =>
  value.toLocaleString('de-DE', { maximumFractionDigits: 1 });

type GaugeProps = {
  vehicle: Vehicle;
  service: Consist['service'];
};

const cleaning = {
  deslag: {
    name: 'Schlacke',
    limits: SLAG_LIMITS,
    action: 'Entschlacken läuft',
  },
  smokebox: {
    name: 'Rauchkammer',
    limits: SMOKEBOX_LIMITS,
    action: 'Reinigung läuft',
  },
};

type CleaningProps = GaugeProps & { kind: keyof typeof cleaning };

function Gauge({ vehicle, service, kind }: CleaningProps) {
  const { name, limits, action } = cleaning[kind];
  const kg = (kind === 'deslag' ? vehicle.slagKg : vehicle.smokeboxKg) ?? 0;
  const amount = kg < 1 ? Math.round(kg * 1000) + ' g' : de(kg) + ' kg';
  const active = service?.kind === kind;
  const limit = `${kg < limits.warn ? '' : 'Zieht schlechter · '}Grenze ${limits.stop} kg`;
  const fraction = active ? service.remaining / SERVICE_DURATION[kind] : 1;
  return (
    <div className="maintenance-gauge">
      <span>
        {name} · {amount}
      </span>
      <small>{active ? action : limit}</small>
      <meter
        aria-label={name}
        aria-valuetext={
          active ? action + ' · anfangs ' + amount : amount + ' · ' + limit
        }
        value={Math.min(1, kg / limits.stop) * fraction}
        title={
          `Ab ${limits.warn} kg zieht die Lok schlechter, ` +
          `bei ${limits.stop} kg bleibt sie liegen.`
        }
      />
    </div>
  );
}

function remainingText(value: number) {
  return value > 0 && value < 0.1 ? 'unter 0,1' : de(value);
}

function interval(vehicle: Vehicle) {
  const left = maintenanceLeft(vehicle);
  return (
    'In ' +
    remainingText(left.hours) +
    ' h Fahrt oder ' +
    remainingText(left.km) +
    ' km'
  );
}

export function MaintenanceGauges(props: GaugeProps) {
  const due = maintenanceDue(props.vehicle);
  return (
    <>
      <Gauge {...props} kind="deslag" />
      <Gauge {...props} kind="smokebox" />
      <span className={due ? 'warning' : ''} data-testid="workshop-info">
        {due
          ? 'Wartung fällig · dreifacher Verschleiß'
          : interval(props.vehicle)}
      </span>
    </>
  );
}
