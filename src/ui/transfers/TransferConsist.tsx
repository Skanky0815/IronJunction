import { useState } from 'react';
import { TrainFront } from 'lucide-react';
import type { VehicleProps } from '../app/derive';
import { VehiclePortrait } from '../VehiclePortrait';
import { consistLength } from '../../simulation/track';
import { formationVehicles } from '../../simulation/transfer-formation-rules';

export function TransferConsist({ ctx, vehicle, consist }: VehicleProps) {
  const [expanded, setExpanded] = useState(false);
  const vehicles = formationVehicles(
    consist.vehicleIds.map((id) => ctx.state.vehicles[id]),
  );
  const shown = expanded ? vehicles : vehicles.slice(0, 6);
  return (
    <section className="transfer-consist-card" aria-label="Zugverband">
      <ConsistHeading {...{ ctx, vehicle, consist }} />
      <div
        className="transfer-portraits"
        tabIndex={0}
        role="group"
        aria-label="Fahrzeuge ab Lok"
      >
        {shown.map((v) => (
          <div className="transfer-portrait" key={v.id}>
            <VehiclePortrait vehicle={v} caption={false} />
            <span>{v.number}</span>
          </div>
        ))}
        {!expanded && vehicles.length > shown.length && (
          <button className="secondary" onClick={() => setExpanded(true)}>
            Weitere {vehicles.length - shown.length} Fahrzeuge
          </button>
        )}
      </div>
    </section>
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
