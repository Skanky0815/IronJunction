import { GoodsBadge, hasLoadIcon } from '../common/WagonGoods';
import { commodityName } from '../../shared/commodity-name';
import { railwayCodes, railways } from '../../shared/railways';
import { ownVehicle } from '../../simulation/prices';
import { wagonClass } from '../../simulation/wagon-classes';
import { automaticConsist } from '../../simulation/freight';
import type { VehicleProps } from './derive';
import { WorkshopInfo } from './WorkshopInfo';
import { WagonCard } from './WagonCard';
import { Spec } from './Spec';
import { LocomotiveSupplies } from './LocomotiveSupplies';
import { currentVmax } from '../../simulation/speed-profile';

const hasLoco = (s: VehicleProps['ctx']['state'], id: string) =>
  s.vehicles[id].kind === 'locomotive';

function VmaxSpec({ ctx, consist }: Omit<VehicleProps, 'vehicle'>) {
  const s = ctx.state;
  if (consist.offstage || !consist.vehicleIds.some((id) => hasLoco(s, id)))
    return null;
  const vmax = currentVmax(s, consist);
  return (
    <Spec label="Zulässig" testId="vmax" guideArea="locomotive-motion">
      {Math.round(vmax.limit * 3.6)} <small>km/h · {vmax.reason}</small>
    </Spec>
  );
}

function MotionSpecs({ ctx, vehicle, consist }: VehicleProps) {
  return (
    <>
      <Spec
        label="Geschwindigkeit"
        testId="speed"
        guideArea="locomotive-motion"
      >
        {(consist.speed * 3.6).toFixed(0)} <small>km/h</small>
      </Spec>
      <VmaxSpec ctx={ctx} consist={consist} />
      <Spec label="Technischer Zustand" guideArea="locomotive-motion">
        <span className="condition-dot" />
        {vehicle.condition.toFixed(1)} <small>%</small>
      </Spec>
    </>
  );
}

export function SupplySpecs({ vehicle }: Pick<VehicleProps, 'vehicle'>) {
  if (vehicle.kind === 'locomotive')
    return <LocomotiveSupplies vehicle={vehicle} />;
  return (
    <Spec label="Ladung">
      {hasLoadIcon(vehicle) ? (
        <GoodsBadge id={vehicle.cargo} />
      ) : (
        commodityName(vehicle.cargo) + ' · '
      )}
      {vehicle.load.toFixed(1)} t
    </Spec>
  );
}

function WagonAvailability({ ctx, vehicle, consist }: VehicleProps) {
  if (
    vehicle.kind !== 'wagon' ||
    !wagonClass(vehicle.model)?.goods ||
    vehicle.orderId !== null ||
    !!ctx.state.transfers.wagonDestinations[vehicle.id] ||
    vehicle.load !== 0 ||
    consist.offstage ||
    automaticConsist(ctx.state, consist)
  )
    return null;
  return <Spec label="Wagenauftrag">Leer · frei für neuen Auftrag</Spec>;
}

export function VehicleSpecs({ ctx, vehicle, consist }: VehicleProps) {
  return (
    <>
      <div className="section-title">
        FAHRZEUGSTATUS
        <span className="tiny-dot" />
      </div>
      <dl className="specs">
        <MotionSpecs ctx={ctx} vehicle={vehicle} consist={consist} />
        {!ownVehicle(vehicle) &&
        vehicle.kind === 'coach' &&
        wagonClass(vehicle.model)?.shape === 'mail' ? (
          <Spec label="Eigentümer">Reichspost</Spec>
        ) : (
          vehicle.administration && (
            <Spec label="Bahnverwaltung">
              {railwayCodes[vehicle.administration]} ·{' '}
              {railways[vehicle.administration]}
            </Spec>
          )
        )}
        <SupplySpecs vehicle={vehicle} />
        <WagonCard {...{ ctx, vehicle, consist }} />
        <WorkshopInfo ctx={ctx} vehicle={vehicle} consist={consist} />
        <WagonAvailability ctx={ctx} vehicle={vehicle} consist={consist} />
      </dl>
    </>
  );
}
