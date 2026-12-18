import { applyCommand } from '../../simulation/engine';
import { MAINTENANCE } from '../../simulation/maintenance';
import type { TestLevel } from '../kit';
import { atOutdoorStand } from './e2e-bw-wartung';

export function maintenanceExample(phase: keyof typeof phases) {
  const pit = phase === 'pit';
  const state = atOutdoorStand(
    pit ? 'pit' : phase === 'shed' ? 'shed' : 'workshop',
  );
  const loco = state.vehicles['lok-01'];
  if (phase === 'shed') return state;
  loco.condition = 98;
  loco.mileage = phase === 'normal' ? 8 : MAINTENANCE.km - 1;
  loco.operatingHours = phase === 'normal' ? 0.5 : 3;
  if (phase === 'normal' || phase === 'near') return state;
  loco.mileage = MAINTENANCE.km;
  const consist = state.consists[0];
  applyCommand(state, {
    type: 'service',
    kind: pit ? 'deslag' : 'smokebox',
    consistId: consist.id,
  });
  return state;
}

const phases = {
  normal: 'Normalbetrieb',
  near: 'Kurz vor der Wartung',
  pit: 'Entschlacken',
  smokebox: 'Rauchkammer reinigen',
  shed: 'Lokschuppen',
};

export function levels(): TestLevel[] {
  return (Object.keys(phases) as (keyof typeof phases)[]).map((phase) => ({
    id: 'lokwartung-' + phase,
    title: { name: 'Testebene', kind: 'T 3 · ' + phases[phase] },
    build: () => maintenanceExample(phase),
  }));
}
