import { platformStop } from '../simulation/station-stops';
import { createWorld } from '../simulation/world';
import { configurePassenger, PASSENGER_DWELL } from '../simulation/passenger';
import { validateSave } from '../persistence/save';

export function compartmentCoachGameSetup(curve = false) {
  const s = createWorld();
  configurePassenger(s, false, 900);
  const p = s.passenger!,
    train = s.consists.find((c) => c.id === p.consistId)!;
  delete train.offstage;
  train.path = curve
    ? [
        { edgeId: 'de', direction: 1 },
        { edgeId: 'sawLead', direction: 1 },
      ]
    : [{ edgeId: 'g0', direction: 1 }];
  train.head = curve
    ? s.network.edges.de.geometry.length + 60
    : platformStop(s.network, 1).distance - 10;
  train.status = 'Abteilwagen-Grafikabnahme';
  p.phase = curve ? 'arriving' : 'boarding';
  p.visit = 1;
  p.stops = curve ? 0 : 1;
  p.dwellRemaining = curve ? 0 : PASSENGER_DWELL / 2;
  s.vehicles['personenwagen-1'].facing = 1;
  s.vehicles['personenwagen-2'].facing = -1;
  s.vehicles['personenwagen-3'].facing = 1;
  if (curve)
    s.network.switches.find((sw) => sw.nodeId === 'e')!.active = 'sawLead';
  s.interlockingMode = 'automatic';
  s.paused = true;
  return validateSave(s);
}

export function passengerPeopleGameSetup() {
  const s = compartmentCoachGameSetup();
  s.passenger!.enabled = true;
  s.passenger!.dwellRemaining = PASSENGER_DWELL;
  return s;
}
