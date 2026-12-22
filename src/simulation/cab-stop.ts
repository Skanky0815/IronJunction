import type { Consist, GameState } from '../shared/types';
import { cancelReservation } from './signalling';
export function parkCab(s: GameState, c: Consist) {
  delete c.cab!.request;
  delete c.cab!.rolling;
  delete c.cab!.mapTarget;
  c.target = null;
  c.acceleration = 0;
  delete c.signalWait;
  delete c.plan;
  cancelReservation(s, c);
  c.cab!.throttle = 0;
  if (!c.cab!.locoBrake && !c.cab!.brake) c.cab!.brake = 100;
  c.status = 'Angehalten';
}
