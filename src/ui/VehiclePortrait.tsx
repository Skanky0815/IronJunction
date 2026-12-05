import { ExpressPortrait } from './ExpressPortrait';
import { isExpressVehicle } from '../rendering/express-coach-vehicle';
import { PwPostPortrait } from './PwPostPortrait';
import { isPwPostVehicle } from '../rendering/pwpost-vehicle';
import { CcPortrait } from './CcPortrait';
import { isCcVehicle } from '../rendering/cc-vehicle';
import { G81Portrait } from './G81Portrait';
import { isG81Vehicle } from '../rendering/g81-vehicle';
import { PwPortrait } from './PwPortrait';
import { isPwVehicle, pwVehicleMark } from '../rendering/pw-vehicle';
import { SmlPortrait } from './SmlPortrait';
import { isSmlVehicle, smlLoad } from '../rendering/sml-vehicle';
import { T11Portrait } from './T11Portrait';
import { isT11Vehicle } from '../rendering/t11-vehicle';
import { T3Portrait } from './T3Portrait';
import { isT3Vehicle } from '../rendering/t3-vehicle';
import { Pw3Portrait } from './Pw3Portrait';
import { isPw3Vehicle } from '../rendering/pw3-vehicle';
import { CompartmentCoachPortrait } from './CompartmentCoachPortrait';
import { isCompartmentCoach } from '../rendering/compartment-coach-vehicle';
import { OmkPortrait } from './OmkPortrait';
import { isOmkVehicle } from '../rendering/omk-vehicle-layout';
import { G10Portrait } from './G10Portrait';
import { isG10Vehicle } from '../rendering/g10-vehicle-layout';
import type { Vehicle } from '../shared/types';
import { wagonClass } from '../simulation/wagon-classes';
import { WagonSide } from './catalog/WagonSide';
import { locomotiveClass } from '../simulation/locomotive-classes';

function CssTrain({ vehicle }: { vehicle: Pick<Vehicle, 'model' | 'kind'> }) {
  const tender = !!locomotiveClass(vehicle.model)?.tender;
  return (
    <div
      className={`css-train ${vehicle.kind} ${tender ? 'g8' : ''}`}
      aria-hidden="true"
    >
      <span className="train-cab" />
      <span className="train-hood" />
      <span className="train-front" />
      {tender && <span className="train-tender" />}
      <i />
      <i />
    </div>
  );
}

type PortraitVehicle = Pick<Vehicle, 'model' | 'kind'> & {
  brakeCab?: boolean;
  length?: number;
  load?: number;
  capacity?: number;
  cargo?: string;
};

function Drawing({ vehicle }: { vehicle: PortraitVehicle }) {
  const c = vehicle.kind === 'locomotive' ? null : wagonClass(vehicle.model);
  const cab = vehicle.brakeCab ?? c?.cab === 'always';
  return c ? <WagonSide c={c} cab={cab} /> : <CssTrain vehicle={vehicle} />;
}

export function VehiclePortrait({ vehicle }: { vehicle: PortraitVehicle }) {
  return (
    <div className="vehicle-preview">
      <PortraitImage vehicle={vehicle} />
      <span>{portraitCaption(vehicle.model)}</span>
    </div>
  );
}
function PortraitImage({ vehicle }: { vehicle: PortraitVehicle }) {
  if (isExpressVehicle(vehicle)) return <ExpressPortrait vehicle={vehicle} />;
  if (isG81Vehicle(vehicle)) return <G81Portrait />;
  if (isPwPostVehicle(vehicle)) return <PwPostPortrait load={vehicle.load} />;
  if (isPwVehicle(vehicle))
    return <PwPortrait load={vehicle.load} mark={pwVehicleMark(vehicle)} />;
  if (isSmlVehicle(vehicle)) return smlPortrait(vehicle);
  if (isCcVehicle(vehicle)) return <CcPortrait vehicle={vehicle} />;
  if (isT11Vehicle(vehicle)) return <T11Portrait />;
  return <StandardPortrait vehicle={vehicle} />;
}
function StandardPortrait({ vehicle }: { vehicle: PortraitVehicle }) {
  return isT3Vehicle(vehicle) ? (
    <T3Portrait />
  ) : isPw3Vehicle(vehicle) ? (
    <Pw3Portrait load={vehicle.load} />
  ) : isCompartmentCoach(vehicle) ? (
    <CompartmentCoachPortrait vehicle={vehicle} />
  ) : isOmkVehicle(vehicle) ? (
    <OmkPortrait
      vehicle={{ ...vehicle, brakeCab: vehicle.brakeCab ?? false }}
    />
  ) : isG10Vehicle(vehicle) ? (
    <G10Portrait cab={vehicle.brakeCab ?? false} />
  ) : (
    <Drawing vehicle={vehicle} />
  );
}
function smlPortrait(vehicle: PortraitVehicle) {
  return (
    <SmlPortrait
      cab={vehicle.brakeCab ?? false}
      load={smlLoad({ load: vehicle.load ?? 0, cargo: vehicle.cargo ?? '' })}
    />
  );
}

function portraitCaption(model: string) {
  return model
    .replace('Preußische ', 'K.P.E.V. · ')
    .replace('Preußischer ', '');
}
