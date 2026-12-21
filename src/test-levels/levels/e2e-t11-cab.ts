import { baggageWagon } from '../../simulation/passenger-baggage';
import { purchasedVehicle } from '../../simulation/procurement';
import { t11Profile } from '../../shared/cab-profile';
import type { TestLevel } from '../kit';
import { testgleisState } from './e2e-testgleis';

export function t11CabState() {
  const state = testgleisState();
  const id = 'lok-01';
  state.vehicles[id] = purchasedVehicle({
    id,
    model: t11Profile.model,
    serial: 410,
    time: 0,
    visit: null,
    pickup: null,
  });
  const van = baggageWagon(state);
  state.vehicles[van.id] = van;
  state.consists[0].id = 't11';
  state.consists[0].vehicleIds.push(van.id);
  return state;
}
export const level: TestLevel = {
  id: 'e2e-t11-cab',
  title: { name: 'Testgleis', kind: 'T 11 · Führerstand mit Pw3' },
  build: t11CabState,
};
