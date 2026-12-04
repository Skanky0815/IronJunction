import type { GameState } from '../shared/types';
import { initialLedger } from '../simulation/ledger';
import { createWorld } from '../simulation/world';
import { configurePassenger } from '../simulation/passenger';
import { platformStop } from '../simulation/station-stops';
import { passengerTrack } from '../simulation/passenger-crossings';
import { validateSave } from '../persistence/save';

export function passengerCrossingGameSetup() {
  const s = createWorld();
  parkShunter(s);
  configurePassenger(s, false, 1800);
  s.time = 10 * 3600 + 20 * 60;
  s.ledger = initialLedger(s.time);
  for (const p of [s.passenger!, s.counterPassenger!]) {
    const edgeId = passengerTrack(s, p),
      c = s.consists.find((c) => c.id === p.consistId)!;
    const direction = p.direction === 'westbound' ? -1 : 1;
    const stop = platformStop(s.network, direction, edgeId).distance;
    delete c.offstage;
    c.path = [{ edgeId, direction }];
    c.head =
      direction === 1 ? stop : s.network.edges[edgeId].geometry.length - stop;
    c.status = 'Fahrgastwechsel · Zugkreuzung';
    p.phase = 'boarding';
    p.visit = 1;
    p.stops = 1;
    p.dwellRemaining = 60;
    p.nextDue = p === s.counterPassenger ? 16.25 * 3600 : 10.75 * 3600;
  }
  s.interlockingMode = 'automatic';
  s.paused = true;
  return validateSave(s);
}

function parkShunter(s: GameState) {
  const c = s.consists.find((c) => c.id === 'c1')!;
  c.path = [{ edgeId: 'shed', direction: 1 }];
  c.head = s.network.edges.shed.geometry.length - 20;
  c.status = 'Bereit · Lokschuppen';
}
