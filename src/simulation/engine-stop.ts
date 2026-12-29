import type { Consist, GameState } from '../shared/types';
import { stopConsist } from './engine-consist-commands';

function dropLevers(c: Consist) {
  if (!c.cab) return;
  delete c.cab.request;
  delete c.cab.rolling;
  delete c.cab.mapTarget;
  c.cab.throttle = 0;
  c.cab.brake = 100;
}

export function signedOff(s: GameState, c: Consist, locomotiveId: string) {
  dropLevers(c);
  stopConsist(s, c);
  for (const o of s.shunting) {
    if (o.locomotiveId !== locomotiveId || o.status !== 'running') continue;
    o.status = 'paused';
    o.started = false;
    delete o.wait;
    o.reason = 'Lok liegen geblieben.';
  }
}
