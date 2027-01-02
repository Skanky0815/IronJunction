import { LoadIcon } from '../common/WagonGoods';
import { ReturnPortrait, type Choice } from './ReturnWagons';
import { TRANSFER_BRAKEMAN_COST } from '../../simulation/transfer-crew-cost';
import { Brake, type BrakeCrew } from './BrakeCrew';
import { TrainFront } from 'lucide-react';
import type { Vehicle } from '../../shared/types';
import type { VehicleProps } from '../app/derive';
import { VehiclePortrait } from '../VehiclePortrait';
import { consistLength } from '../../simulation/track';
import { formationVehicles } from '../../simulation/transfer-formation-rules';

import './return-cards.css';

type Props = VehicleProps & { crew?: BrakeCrew; choice?: Choice };

export function TransferConsist(p: Props) {
  const crew = p.choice ?? p.crew;
  return (
    <section className="transfer-consist-card" aria-label="Zugverband">
      <ConsistHeading {...p} />
      <Portraits {...p} />
      {crew && (!p.choice || p.choice.ids.length > 0) && (
        <div className="return-crew">
          {crew.brakemen.length} Bremser · je {TRANSFER_BRAKEMAN_COST} M
        </div>
      )}
    </section>
  );
}

function Portraits({ ctx, consist, choice, crew }: Props) {
  const fleet = ctx.state.vehicles;
  const vehicles = formationVehicles(consist.vehicleIds.map((id) => fleet[id]));
  return (
    <div
      className={
        choice ? 'transfer-portraits return-cards' : 'transfer-portraits'
      }
      tabIndex={0}
      role="group"
      aria-label="Fahrzeuge ab Lok"
    >
      {vehicles.map((v, index) => (
        <Portrait key={v.id} {...{ v, index, choice, crew }} />
      ))}
    </div>
  );
}

function Portrait({
  v,
  index,
  choice,
  crew,
}: {
  v: Vehicle;
  index: number;
  crew?: BrakeCrew;
  choice?: Choice;
}) {
  if (choice && choice.ids.includes(v.id))
    return <ReturnPortrait {...choice} v={v} index={index - 1} />;
  return (
    <div className="transfer-portrait">
      <VehiclePortrait vehicle={v} caption={false} />
      <span>
        <LoadIcon vehicle={v} standalone />
        {v.number}
      </span>
      {crew && <Brake v={v} {...crew} />}
    </div>
  );
}

function ConsistHeading({ ctx, vehicle, consist }: VehicleProps) {
  const vehicles = consist.vehicleIds;
  return (
    <header className="transfer-consist-heading">
      <span className="transfer-icon">
        <TrainFront size={22} />
      </span>
      <div>
        <span className="type-pill">EIGENE ÜBERGABE</span>
        <h3>{vehicle.number}</h3>
      </div>
      <span className="transfer-consist-size">
        {vehicles.length} Fahrzeuge ·{' '}
        {Math.round(consistLength(ctx.state, consist))} m
      </span>
    </header>
  );
}
