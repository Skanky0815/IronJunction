import { locomotiveClass } from '../../simulation/locomotive-classes';
import type { Vehicle } from '../../shared/types';

type SupplyGaugeProps = {
  label: string;
  value: number;
  capacity?: number;
  unit: string;
  guideArea?: string;
};
export function SupplyGauge({
  label,
  value,
  capacity,
  unit,
  guideArea,
}: SupplyGaugeProps) {
  const percent = capacity ? Math.round((100 * value) / capacity) : null;
  return (
    <div className="supply-spec" data-guide-area={guideArea}>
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
        guideArea="locomotive-supplies"
        value={vehicle.fuel}
        capacity={capacity?.fuel}
        unit="kg"
      />
      <SupplyGauge
        label="Wasservorrat"
        guideArea="locomotive-supplies"
        value={vehicle.water}
        capacity={capacity?.water}
        unit="l"
      />
      <SupplyGauge
        label="Sandvorrat"
        guideArea="locomotive-supplies"
        value={vehicle.sand}
        capacity={capacity?.sand}
        unit="kg"
      />
    </>
  );
}
