import { locomotiveClass } from '../../simulation/locomotive-classes';
import type { Vehicle } from '../../shared/types';

type SupplyGaugeProps = {
  label: string;
  value: number;
  capacity?: number;
  unit: string;
};
function SupplyGauge({ label, value, capacity, unit }: SupplyGaugeProps) {
  const percent = capacity ? Math.round((100 * value) / capacity) : null;
  return (
    <div className="supply-spec">
      <dt>{label}</dt>
      <dd>
        {Math.round(value)} {unit}
        {percent !== null && <small> · {percent} %</small>}
      </dd>
      {capacity !== undefined && capacity > 0 && (
        <meter
          aria-label={label}
          min={0}
          max={capacity}
          value={value}
          aria-valuetext={`${Math.round(value)} von ${capacity} ${unit} · ${percent} %`}
        />
      )}
    </div>
  );
}

export function LocomotiveSupplies({ vehicle }: { vehicle: Vehicle }) {
  const capacity = locomotiveClass(vehicle.model);
  return (
    <>
      <SupplyGauge
        label="Kohlevorrat"
        value={vehicle.fuel}
        capacity={capacity?.fuel}
        unit="kg"
      />
      <SupplyGauge
        label="Wasservorrat"
        value={vehicle.water}
        capacity={capacity?.water}
        unit="l"
      />
      <SupplyGauge
        label="Sandvorrat"
        value={vehicle.sand}
        capacity={capacity?.sand}
        unit="kg"
      />
    </>
  );
}
