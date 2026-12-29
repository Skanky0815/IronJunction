import { LoadIcon } from '../common/WagonGoods';
import { canTake } from '../../simulation/cab';
import { X } from 'lucide-react';
import { FollowControl } from './FollowControl';
import { ShuntingPanel } from '../shunting/ShuntingPanel';
import { ownVehicle } from '../../simulation/prices';
import { defectOf, working } from '../../simulation/locomotive-condition';
import { Breakdown } from './Breakdown';
import { VehiclePortrait } from '../VehiclePortrait';
import { LoadingSourceChoice } from './LoadingSourceChoice';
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

function CloseInspector({ ctx }: Pick<VehicleProps, 'ctx'>) {
  return (
    <button
      type="button"
      className="icon-button compact inspector-close"
      aria-label="Inspektor schließen"
      title="Inspektor schließen"
      onClick={() => ctx.ui.select(null)}
    >
      <X size={16} />
    </button>
  );
}

function statusText(
  vehicle: VehicleProps['vehicle'],
  consist: VehicleProps['consist'],
) {
  if (consist.offstage) return 'Außerhalb';
  if (defectOf(vehicle)) return 'Liegen geblieben';
  return consist.speed > 0 ? 'In Fahrt' : 'Bereit';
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
        <CloseInspector ctx={ctx} />
      </div>
      <p>
        <span>
          <LoadIcon vehicle={vehicle} standalone /> {vehicle.number}
        </span>
        <TrainTag consist={consist} />
        <span className="status-tag">{statusText(vehicle, consist)}</span>
      </p>
    </div>
  );
}

function Take({ ctx, consist, vehicle }: VehicleProps) {
  if (!canTake(ctx.state, consist, vehicle.id)) return null;
  return (
    <button
      className="primary full"
      onClick={() =>
        ctx.command({
          type: 'cab',
          locomotiveId: vehicle.id,
          action: { kind: 'take' },
        })
      }
    >
      Lok übernehmen
    </button>
  );
}
function VehicleBody(props: VehicleProps) {
  const { ctx, vehicle, consist } = props;
  return (
    <div className="panel-content vehicle-details">
      <Take {...props} />
      <Breakdown {...props} />
      <VehicleSpecs {...props} />
      <LoadingSourceChoice ctx={ctx} vehicle={vehicle} />
      <CargoDetails
        state={ctx.state}
        consist={consist}
        command={ctx.command}
        compactAway
      />
      {!consist.cab && vehicle.kind === 'locomotive' && (
        <VehicleOrder {...props} />
      )}
      {!consist.cab && working(vehicle) && ownVehicle(vehicle) && (
        <ShuntingPanel ctx={ctx} loco={vehicle.id} />
      )}
      {!consist.cab && <VehicleActions {...props} />}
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
