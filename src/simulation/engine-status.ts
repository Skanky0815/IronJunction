import { RESISTANCE } from './motion';
import { signalName } from '../shared/signal-labels';
import type { Consist, Network } from '../shared/types';

export function motionStatus(c: Consist, acceleration: number) {
  if (c.stopReason === 'manual') return 'Betriebsbremsung';
  if (
    c.cab &&
    !c.cab.throttle &&
    !c.cab.trainBar &&
    !c.cab.directBar &&
    acceleration >= -RESISTANCE - 1e-7
  )
    return 'Rollt';
  if (acceleration < -0.001) return 'Bremst';
  if (acceleration > 0.001) return 'Beschleunigt';
  return c.movementMode === 'train' ? 'Zugfahrt' : 'Rangierfahrt';
}
export function arrivalStatus(c: Consist, network?: Network) {
  if (c.stopReason === 'signal')
    return c.signalWait
      ? `Wartet vor Signal ${network ? signalName(network, c.signalWait.signalId) : c.signalWait.signalId}`
      : 'Wartet auf Weiterfahrt';
  if (c.stopReason === 'occupied') return 'Halt vor belegtem Gleis';
  if (c.stopReason === 'manual') return 'Angehalten';
  return 'Ziel erreicht';
}
export function arrivalMessage(
  c: Consist,
  continuous: boolean,
  network?: Network,
) {
  if (c.cab && c.stopReason === 'destination')
    return 'Ende des Fahrwegs erreicht.';
  if (c.stopReason === 'signal')
    return c.signalWait
      ? `Stehe vor Signal ${network ? signalName(network, c.signalWait.signalId) : c.signalWait.signalId}, Ziel bleibt vorgemerkt.`
      : 'Signalhalt. Fahrauftrag bleibt vorgemerkt.';
  if (c.stopReason === 'occupied')
    return 'Halt vor Fahrzeugen. Kuppeln ist jetzt möglich.';
  if (c.stopReason === 'manual') return 'Betriebsbremsung abgeschlossen.';
  return continuous
    ? 'Zielpunkt erreicht. Fahrauftrag abgeschlossen.'
    : 'Zielpunkt erreicht. Fahrstraße bitte auflösen.';
}
