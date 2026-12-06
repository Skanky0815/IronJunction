import { wagonClass } from '../../simulation/wagon-classes';
import { automaticConsist } from '../../simulation/freight';
import { vehiclePoses } from '../../simulation/track';
import type { VehicleProps } from './derive';
import { Spec } from './Spec';
import { LocomotiveSupplies } from './LocomotiveSupplies';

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
  if (vehicle.kind === 'locomotive')
    return <LocomotiveSupplies vehicle={vehicle} />;
  return (
    <Spec label="Ladung">
      {vehicle.cargo} · {vehicle.load.toFixed(1)} t
    </Spec>
  );
}

function WagonAvailability({ ctx, vehicle, consist }: VehicleProps) {
  if (
    vehicle.kind !== 'wagon' ||
    !wagonClass(vehicle.model)?.goods ||
    vehicle.orderId !== null ||
    vehicle.load !== 0 ||
    consist.offstage ||
    automaticConsist(ctx.state, consist)
  )
    return null;
  return <Spec label="Wagenauftrag">Leer · frei für neuen Auftrag</Spec>;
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
        <WagonAvailability ctx={ctx} vehicle={vehicle} consist={consist} />
        <div>
          <dt>Standort</dt>
          <dd>{state.network.edges[pose.edgeId].name.split(' · ')[0]}</dd>
        </div>
      </dl>
    </>
  );
}
