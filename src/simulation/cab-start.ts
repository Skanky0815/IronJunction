import type { Cab, Consist, GameState } from '../shared/types';
import { cabAcceleration } from './cab-motion';
import { accelerationLimit } from './motion';
import { defectOf } from './locomotive-condition';
import { DEFECTS } from './locomotive-damage';
import { doorsHold } from './passenger-doors';

function pressure(value: number) {
  return value.toFixed(2).replace('.', ',') + ' bar';
}

export function cabStartReason(s: GameState, c: Consist) {
  const cab = c.cab;
  if (!cab || c.speed || c.uncoupling) return;
  const defect = defectOf(s.vehicles[cab.locomotiveId]);
  if (defect) return `${DEFECTS[defect].name} · Lok zurückgeben.`;
  if (!cab.throttle) {
    if (
      c.status.startsWith('Anfahren gesperrt') ||
      c.status === 'Sicherungshalt'
    )
      return c.status;
    return;
  }
  if (s.paused) return 'Pause · Simulation fortsetzen.';
  if (!cab.direction) return 'Steuerung auf Vor oder Zurück stellen.';
  if (doorsHold(s, c)) return 'Wagentüren schließen noch.';
  const active = s.reservations.some(
    (r) => r.consistId === c.id && r.phase === 'active',
  );
  if (c.target === null || !active)
    return 'Kein aktiver Fahrweg · Regler schließen und Fahrweg prüfen.';
  const limit = accelerationLimit(s, c);
  if (cabAcceleration(s, c, limit) > 0) return;
  if (!limit || !cab.boilerBar)
    return 'Zugkraft reicht zum Anfahren nicht aus.';
  return brakeReason(cab);
}
function brakeReason(cab: Cab) {
  const brakes = [];
  if (cab.trainBar > 0) brakes.push('Zugbremse ' + pressure(cab.trainBar));
  if (cab.directBar > 0) brakes.push('Lokbremse ' + pressure(cab.directBar));
  return (
    brakes.join(' · ') +
    (cab.brake || cab.locoBrake ? ' · Bremse lösen.' : ' · Druck sinkt noch.')
  );
}
