import type { Consist, Vehicle } from '../../shared/types';
import { maintenanceDue, maintenanceLeft } from '../../simulation/maintenance';
import { SERVICE_DURATION } from '../../simulation/service';

const de = (value: number) =>
  value.toLocaleString('de-DE', { maximumFractionDigits: 1 });

type GaugeProps = {
  vehicle: Vehicle;
  service: Consist['service'];
};

const cleaning = {
  deslag: { name: 'Schlacke', midpoint: 10, action: 'Entschlacken läuft' },
  smokebox: { name: 'Rauchkammer', midpoint: 2, action: 'Reinigung läuft' },
};

type CleaningProps = GaugeProps & { kind: keyof typeof cleaning };

function Gauge({ vehicle, service, kind }: CleaningProps) {
  const { name, midpoint, action } = cleaning[kind];
  const kg = (kind === 'deslag' ? vehicle.slagKg : vehicle.smokeboxKg) ?? 0;
  const amount = kg < 1 ? Math.round(kg * 1000) + ' g' : de(kg) + ' kg';
  const active = service?.kind === kind;
  const fraction = active ? service.remaining / SERVICE_DURATION[kind] : 1;
  return (
    <div className="maintenance-gauge">
      <span>
        {name} · {amount}
      </span>
      <small>{active ? action : 'Kein Grenzwert'}</small>
      <meter
        aria-label={name}
        aria-valuetext={
          active
            ? action + ' · anfangs ' + amount
            : amount + ' · kein Grenzwert'
        }
        value={(kg / (kg + midpoint)) * fraction}
        title={
          midpoint +
          ' kg entsprechen der Balkenmitte. Es gibt keine feste Grenze.'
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
