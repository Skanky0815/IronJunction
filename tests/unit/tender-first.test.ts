import { describe, expect, it } from 'vitest';
import type { Consist } from '../../src/shared/types';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { requestFreight } from '../../src/simulation/freight';
import { configurePassenger } from '../../src/simulation/passenger';
import {
  KMH,
  TENDER_FIRST_LIMIT,
  vehicleLimit,
} from '../../src/simulation/speed-profile';

function only(id: string): Consist {
  return {
    id: 'probe',
    movementMode: 'train',
    vehicleIds: [id],
    path: [{ edgeId: 'g1', direction: 1 }],
    head: 100,
    target: null,
    speed: 0,
    acceleration: 0,
    stopReason: 'destination',
    status: '',
  };
}

describe('Schlepptenderloks mit Tender voran', () => {
  it('fahren höchstens 45 km/h, Tenderloks bleiben unbeschränkt', () => {
    const s = loadingWorld();
    requestFreight(s);
    configurePassenger(s, true, 900);
    const g81 = s.vehicles[s.freight!.locomotiveId];
    const t11 = s.vehicles[s.passenger!.locomotiveId];
    expect(vehicleLimit(s, only(g81.id))).toBeCloseTo(g81.maxSpeed * KMH);
    g81.facing = -1;
    t11.facing = -1;
    expect(vehicleLimit(s, only(g81.id))).toBeCloseTo(TENDER_FIRST_LIMIT);
    expect(vehicleLimit(s, only(t11.id))).toBeCloseTo(t11.maxSpeed * KMH);
  });
});
