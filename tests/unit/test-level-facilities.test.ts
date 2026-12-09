import { describe, expect, it } from 'vitest';
import { buildTestLevel } from '../../src/test-levels/levels';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { canService } from '../../src/simulation/service';
import {
  waterCraneConnection,
  waterCraneSites,
} from '../../src/simulation/water-cranes';
import { coalCraneSites } from '../../src/simulation/coal-sites';
import { quarryOrders } from '../../src/simulation/quarry-loading';
import {
  hasCoaling,
  hasQuarry,
  hasWaterCrane,
} from '../../src/rendering/world-view-facilities';
import type { Network } from '../../src/shared/types';

const facilities = (network: Network) => ({
  waterCrane: hasWaterCrane(network),
  coaling: hasCoaling(network),
  quarry: hasQuarry(network),
});

describe('facilities follow the network', () => {
  it('keeps every facility in Falkenried', () => {
    expect(facilities(createWorld().network)).toEqual({
      waterCrane: true,
      coaling: true,
      quarry: true,
    });
  });

  it.each(['e2e-testgleis', 'e2e-g81-kurve'])('%s has no facilities', (id) => {
    expect(facilities(buildTestLevel(id).network)).toEqual({
      waterCrane: false,
      coaling: false,
      quarry: false,
    });
  });

  it('places the Bw cranes exactly like Falkenried on the shed track', () => {
    const network = buildTestLevel('e2e-bw-wasserkran').network;
    expect(facilities(network)).toEqual({
      waterCrane: true,
      coaling: true,
      quarry: false,
    });
    const falkenried = createWorld().network;
    expect(waterCraneSites(network)).toEqual(waterCraneSites(falkenried));
    expect(coalCraneSites(network)).toEqual(coalCraneSites(falkenried));
  });

  it('only offers the quarry on the quarry level', () => {
    expect(facilities(buildTestLevel('e2e-schotterwerk').network)).toEqual({
      waterCrane: false,
      coaling: false,
      quarry: true,
    });
  });
});

describe('facility levels', () => {
  it('drives the T3 to the water crane and keeps running', () => {
    const s = buildTestLevel('e2e-bw-wasserkran');
    expect(canService(s, s.consists[0], 'water')).not.toBeNull();
    applyCommand(s, {
      type: 'driveToWaterCrane',
      vehicleId: 'lok-01',
      craneId: 'depot',
    });
    for (let i = 0; i < 2000 && !s.consists[0].service; i++) tick(s);
    expect(s.consists[0].service?.kind).toBe('water');
    for (let i = 0; i < 2000; i++) tick(s);
    expect(s.vehicles['lok-01'].water).toBeGreaterThan(1500);
  });

  it('starts the T3 ready at the water crane', () => {
    const s = buildTestLevel('e2e-bw-wasserkran-am-kran'),
      c = s.consists[0];
    const [site] = waterCraneSites(s.network);
    expect(waterCraneConnection(s, 'lok-01', site)).not.toBeNull();
    expect(c.service).toBeUndefined();
    expect(s.vehicles['lok-01'].water).toBe(1500);
    expect(canService(s, c, 'water')).toBeNull();
  });

  it('starts the T3 ready at the coaling crane with the Bw stock', () => {
    const s = buildTestLevel('e2e-bw-bekohlung');
    expect(canService(s, s.consists[0], 'coal')).toBeNull();
  });

  it('starts quarry loading for all three open wagons', () => {
    const s = buildTestLevel('e2e-schotterwerk'),
      c = s.consists[0];
    expect(quarryOrders(s, c)).toHaveLength(3);
    applyCommand(s, { type: 'loadQuarry', consistId: c.id });
    expect(c.quarry?.phase).toBe('position');
  });
});
