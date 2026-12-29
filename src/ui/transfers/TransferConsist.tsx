import { LoadIcon } from '../common/WagonGoods';
import { ReturnPortrait, type Choice } from './ReturnWagons';
import { TRANSFER_BRAKEMAN_COST } from '../../simulation/transfer-crew-cost';
import { useState } from 'react';
import { TrainFront } from 'lucide-react';
import type { Vehicle } from '../../shared/types';
import type { VehicleProps } from '../app/derive';
import { VehiclePortrait } from '../VehiclePortrait';
import { consistLength } from '../../simulation/track';
import { formationVehicles } from '../../simulation/transfer-formation-rules';

import './return-cards.css';

type Props = VehicleProps & { choice?: Choice };

export function TransferConsist(p: Props) {
  return (
    <section className="transfer-consist-card" aria-label="Zugverband">
      <ConsistHeading {...p} />
      <Portraits {...p} />
      {p.choice && p.choice.ids.length > 0 && (
        <div className="return-crew">
          {p.choice.brakemen.length} Bremser · je {TRANSFER_BRAKEMAN_COST} M
        </div>
      )}
    </section>
  );
}

function Portraits({ ctx, consist, choice }: Props) {
  const [expanded, setExpanded] = useState(false);
  const fleet = ctx.state.vehicles;
  const vehicles = formationVehicles(consist.vehicleIds.map((id) => fleet[id]));
  const shown = choice || expanded ? vehicles : vehicles.slice(0, 6);
  const extra = vehicles.length - shown.length;
  return (
    <div
      className={
        choice ? 'transfer-portraits return-cards' : 'transfer-portraits'
      }
      tabIndex={0}
      role="group"
      aria-label="Fahrzeuge ab Lok"
    >
      {shown.map((v, index) => (
        <Portrait key={v.id} {...{ v, index, choice }} />
      ))}
      {extra > 0 && (
        <button className="secondary" onClick={() => setExpanded(true)}>
          Weitere {extra} Fahrzeuge
        </button>
      )}
    </div>
  );
}

function Portrait({
  v,
  index,
  choice,
}: {
  v: Vehicle;
  index: number;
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
