import { expect, it, vi } from 'vitest';
import { coalSupplySetup } from '../helpers/coal-supply';
import { createWorld } from '../../src/simulation/world';
import { waterCraneSites } from '../../src/simulation/water-cranes';
import { T3_GEOMETRY, T3_WATER_INLET } from '../../src/shared/t3-geometry';
import { depotPour } from '../../src/ui/sound/depot-hearing';
import { depotTakes } from '../../src/ui/sound/recorded-running';
import { SYNTH_RATE } from '../../src/ui/sound/synth/resonance';

it('lässt nur bei eingeschwenktem Ausleger und passendem Halt Wasser rauschen', () => {
  const s = createWorld(),
    c = s.consists[0];
  c.path = [{ edgeId: 'shed', direction: 1 }];
  c.head =
    waterCraneSites(s.network)[0].distance -
    (T3_WATER_INLET.x + T3_GEOMETRY.center) +
    s.vehicles['lok-01'].length / 2;
  c.service = { kind: 'water', remaining: 43 };
  expect(depotPour(s, c)).toBeUndefined();
  c.service.remaining = 42;
  expect(depotPour(s, c)).toMatchObject({ name: 'water', offset: 0 });
  c.service.remaining = 5;
  expect(depotPour(s, c)).toBeUndefined();
  c.service.remaining = 30;
  c.head += 12;
  expect(depotPour(s, c)).toBeUndefined();
});

it('wechselt den Klang pro Hunt und schweigt beim Schwenken', () => {
  const { s, c } = coalSupplySetup();
  c.service = {
    kind: 'coal',
    remaining: 41,
    coal: { amount: 500, duration: 60, delivered: 0 },
  };
  expect(depotPour(s, c)).toBeUndefined();
  c.service.remaining = 40;
  expect(depotPour(s, c)).toMatchObject({ name: 'coal', index: 0, offset: 0 });
  c.service.remaining = 38.5;
  expect(depotPour(s, c)).toBeUndefined();
  c.service.remaining = 9.5;
  expect(depotPour(s, c)).toMatchObject({
    name: 'coal',
    index: 1,
    offset: 0.5,
  });
  c.offstage = 'depot';
  expect(depotPour(s, c)).toBeUndefined();
});

it('liest eine Wasserschleife und zwei getrennte Schüttgeräusche', async () => {
  const { readFileSync } = await vi.importActual<{
    readFileSync: (path: string) => Uint8Array;
  }>('node:fs');
  const raw = readFileSync('src/ui/sound/recordings/depot.pcm');
  const {
    water: [w],
    coal,
  } = depotTakes(new DataView(raw.buffer, raw.byteOffset, raw.byteLength))!;
  expect(w).toHaveLength(10 * SYNTH_RATE);
  expect(Math.abs(w[0] - w[w.length - 1])).toBeLessThan(0.01);
  expect(coal).toHaveLength(2);
  for (const take of coal) {
    expect(take).toHaveLength(1.5 * SYNTH_RATE);
    expect(take[0]).toBe(0);
    expect(take.at(-1)).toBe(0);
  }
  expect(coal[0].some((v, i) => v !== coal[1][i])).toBe(true);
  expect(depotTakes(new DataView(new ArrayBuffer(4)))).toBeNull();
});
