import { FollowControl } from './FollowControl';
import { ShuntingPanel } from '../shunting/ShuntingPanel';
import { ownVehicle } from '../../simulation/prices';
import { VehiclePortrait } from '../VehiclePortrait';
import { CargoDetails } from '../CargoPanel';
import type { VehicleProps } from './derive';
import { locomotiveName, wagonVariant } from './derive';
import { VehicleSpecs } from './VehicleSpecs';
import { VehicleOrder } from './VehicleOrder';
import { VehicleActions } from './VehicleActions';
import { ConsistList } from './ConsistList';
import { trainLabel, trainName } from '../../simulation/train-numbers';

function TrainTag({ consist }: Pick<VehicleProps, 'consist'>) {
  if (!consist.train) return null;
  return (
    <span
      className="status-tag"
      data-testid="train-run"
      title={trainName(consist.train)}
    >
      {trainLabel(consist.train)}
    </span>
  );
}

function VehicleTitle({ ctx, vehicle, consist }: VehicleProps) {
  return (
    <div className="vehicle-title">
      <div className="vehicle-title-heading">
        <FollowControl ctx={ctx} vehicle={vehicle} consist={consist} />
        <h2>
          {vehicle.kind === 'locomotive'
            ? locomotiveName(vehicle)
            : vehicle.model.split(' · ')[0] + wagonVariant(vehicle)}
        </h2>
      </div>
      <p>
        {vehicle.number}
        <TrainTag consist={consist} />
        <span className="status-tag">
          {consist.offstage
            ? 'Außerhalb'
            : consist.speed > 0
              ? 'In Fahrt'
              : 'Bereit'}
        </span>
      </p>
    </div>
  );
}

function VehicleBody(props: VehicleProps) {
  const { ctx, vehicle, consist } = props;
  return (
    <div className="panel-content vehicle-details">
      <VehicleSpecs {...props} />
      <CargoDetails
        state={ctx.state}
        consist={consist}
        command={ctx.command}
        compactAway
      />
      {vehicle.kind === 'locomotive' && <VehicleOrder {...props} />}
      {vehicle.kind === 'locomotive' && ownVehicle(vehicle) && (
        <ShuntingPanel ctx={ctx} loco={vehicle.id} />
      )}
      <VehicleActions {...props} />
      <ConsistList {...props} />
    </div>
  );
}

export function VehicleDetails(props: VehicleProps) {
  return (
    <>
      <VehicleTitle {...props} />
      <VehiclePortrait vehicle={props.vehicle} caption={false} />
      <VehicleBody {...props} />
    </>
  );
}
