import type { Consist, GameState, Vehicle } from '../../shared/types';
import { ownVehicle } from '../../simulation/prices';
import {
  MAINTENANCE,
  maintenanceDue,
  maintenanceLeft,
} from '../../simulation/maintenance';
import { SERVICE_DURATION } from '../../simulation/service';
import {
  WORKSHOP_PLACES,
  workshopInUse,
  workshopPlace,
} from '../../simulation/workshop';

const de = (value: number) =>
  value.toLocaleString('de-DE', { maximumFractionDigits: 1 });

export function repairLabel(v: Vehicle) {
  return maintenanceDue(v)
    ? `Wartung und Reparatur · ${MAINTENANCE.duration / 60} min`
    : `Reparieren · ${SERVICE_DURATION.repair} s`;
}

function maintenanceText(v: Vehicle) {
  if (maintenanceDue(v))
    return 'Wartung fällig: Verschleiß dreifach, bis die Lok in der Werkstatt war.';
  const left = maintenanceLeft(v);
  return `Nächste Wartung in ${de(Math.max(0, left.hours))} h Fahrt oder ${de(Math.max(0, left.km))} km.`;
}

function queueText(state: GameState, v: Vehicle) {
  const place = workshopPlace(state, v.id);
  const used = workshopInUse(state);
  const queue = state.workshop.queue.length;
  const base = `Werkstatt: ${used} von ${WORKSHOP_PLACES} Plätzen belegt`;
  if (place) return `${base} · diese Lok wartet auf Platz ${place}.`;
  return queue ? `${base} · ${queue} Lok(s) in der Warteschlange.` : `${base}.`;
}

export function WorkshopInfo({
  state,
  consist,
}: {
  state: GameState;
  consist: Consist;
}) {
  const v = state.vehicles[consist.vehicleIds[0]];
  if (v.kind !== 'locomotive' || !ownVehicle(v)) return null;
  return (
    <div className="workshop-info" data-testid="workshop-info">
      <p className={maintenanceDue(v) ? 'warning' : 'subtle'}>
        {maintenanceText(v)}
      </p>
      <p className="subtle">{queueText(state, v)}</p>
    </div>
  );
}
