import { vehiclePoses } from '../../simulation/track';
import type { VehicleProps } from './derive';
import { Spec } from './Spec';

function MotionSpecs({ vehicle, consist }: Omit<VehicleProps, 'ctx'>) {
  return (
    <>
      <Spec label="Geschwindigkeit" testId="speed">
        {(consist.speed * 3.6).toFixed(0)} <small>km/h</small>
      </Spec>
      <Spec label="Technischer Zustand">
        <span className="condition-dot" />
        {vehicle.condition.toFixed(1)} <small>%</small>
      </Spec>
    </>
  );
}

function SupplySpecs({ vehicle }: Pick<VehicleProps, 'vehicle'>) {
  return (
    <>
      <div>
        <dt>{vehicle.kind === 'locomotive' ? 'Kohlevorrat' : 'Ladung'}</dt>
        <dd>
          {vehicle.kind === 'locomotive'
            ? `${Math.round(vehicle.fuel)} kg`
            : `${vehicle.cargo} · ${vehicle.load.toFixed(1)} t`}
        </dd>
      </div>
      {vehicle.kind === 'locomotive' && (
        <div>
          <dt>Wasservorrat</dt>
          <dd>{Math.round(vehicle.water)} l</dd>
        </div>
      )}
    </>
  );
}

export function VehicleSpecs({ ctx, vehicle, consist }: VehicleProps) {
  const { state } = ctx;
  const pose = vehiclePoses(state).find((p) => p.id === vehicle.id)!;
  return (
    <>
      <div className="section-title">
        FAHRZEUGSTATUS
        <span className="tiny-dot" />
      </div>
      <dl className="specs">
        <MotionSpecs vehicle={vehicle} consist={consist} />
        <SupplySpecs vehicle={vehicle} />
        <div>
          <dt>Standort</dt>
          <dd>{state.network.edges[pose.edgeId].name.split(' · ')[0]}</dd>
        </div>
      </dl>
    </>
  );
}
