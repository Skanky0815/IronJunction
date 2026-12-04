import { TransferActions } from '../transfers/TransferActions';
import { ShuntingPanel } from '../shunting/ShuntingPanel';
import { ownVehicle } from '../../simulation/prices';
import { Navigation } from 'lucide-react';
import { VehiclePortrait } from '../VehiclePortrait';
import { CargoDetails } from '../CargoPanel';
import type { VehicleProps } from './derive';
import { locomotiveName, wagonVariant } from './derive';
import { VehicleSpecs } from './VehicleSpecs';
import { MovementControls } from './MovementControls';
import { DepotService } from './DepotService';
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

function VehicleTitle({ vehicle, consist }: Omit<VehicleProps, 'ctx'>) {
  return (
    <div className="vehicle-title">
      <span className="type-pill">
        {vehicle.kind === 'locomotive'
          ? 'DAMPFLOKOMOTIVE · UM 1920'
          : vehicle.kind === 'coach'
            ? 'PERSONENWAGEN · UM 1920'
            : 'GÜTERWAGEN'}
      </span>
      <h2>
        {vehicle.kind === 'locomotive'
          ? locomotiveName(vehicle)
          : vehicle.model.split(' · ')[0] + wagonVariant(vehicle)}
      </h2>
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
      <CargoDetails state={ctx.state} consist={consist} command={ctx.command} />
      <MovementControls {...props} />
      {vehicle.kind === 'locomotive' && !ctx.sel.automatic && (
        <DepotService {...props} />
      )}
      {vehicle.kind === 'locomotive' && <VehicleOrder {...props} />}
      {vehicle.kind === 'locomotive' && ownVehicle(vehicle) && (
        <ShuntingPanel ctx={ctx} loco={vehicle.id} />
      )}
      <TransferActions {...props} />
      <VehicleActions {...props} />
      <ConsistList {...props} />
      <div className="quiet-note">
        <Navigation size={13} />
        Spitze oben · Fahrtrichtung vorwärts
      </div>
    </div>
  );
}

export function VehicleDetails(props: VehicleProps) {
  return (
    <>
      <VehicleTitle vehicle={props.vehicle} consist={props.consist} />
      <VehiclePortrait vehicle={props.vehicle} />
      <VehicleBody {...props} />
    </>
  );
}
