import { expect, it } from 'vitest';
import {
  districtPreview,
  freightPreview,
} from '../../src/test-levels/regional-freight';
import {
  advanceFreightRegion,
  type FreightRegion,
} from '../../src/simulation/regional-freight';
import { applyCommand, FIXED_DT } from '../../src/simulation/engine';
import { localId } from '../../src/linked/vehicle-ids';
import { regionalConflict } from '../../src/simulation/regional-block';
import { requireNeighbourPortal } from '../../src/simulation/neighbour-connection';

function advance(r: FreightRegion, phase: FreightRegion['run']['phase']) {
  const end = r.home.tick + 1800 / FIXED_DT;
  while (!r.home.state.paused && r.home.tick < end && r.run.phase !== phase) {
    advanceFreightRegion(r);
    const copies = [r.home, r.port].filter(
      (st) => st.state.vehicles[localId(r.run.wagon, st.id)],
    ).length;
    const transit = r.transfers.filter(
      (t) =>
        t.phase === 'departed' &&
        t.train.vehicles.some((v) => v.id === r.run.wagon),
    ).length;
    if (copies + transit !== 1)
      throw Error('Bestand des Rungenwagens stimmt nicht.');
  }
  expect(r.run.phase, r.run.wait).toBe(phase);
  expect(r.home.state.time).toBe(r.port.state.time);
}

it('liefert nur auf Auftrag und bringt denselben leeren Wagen zurück', () => {
  const r = freightPreview();
  const { home, port, run } = r;
  const s = home.state;
  const id = localId(run.wagon, home.id);
  const before = s.vehicles[id].mileage;
  const order = port.state.economy.transports.find(
    (t) => t.id === run.transportId,
  )!;
  expect(order.amount).toBe(8);
  expect(order.delivered).toBe(0);
  expect(r.transfers).toHaveLength(0);
  applyCommand(s, { type: 'regionalFreight', action: 'return' });
  expect(run.requested).toBeUndefined();
  applyCommand(s, { type: 'regionalFreight', action: 'send' });
  advance(r, 'transit');
  const line = requireNeighbourPortal(
    port.state.network,
    home.id,
    'inbound',
  ).lineId;
  expect(
    regionalConflict(port.state, line, 'outbound', 'anderer'),
  ).toBeTruthy();
  advance(r, 'empty');
  expect(port.state.vehicles[run.wagon]).toMatchObject({
    number: run.number,
    load: 0,
  });
  expect(order.delivered).toBeCloseTo(run.amount);
  expect(s.paused).toBe(true);
  expect(r.transfers).toHaveLength(1);
  expect(run.reserved).toBe(false);
  applyCommand(s, { type: 'regionalFreight', action: 'return' });
  advance(r, 'home');
  expect(s.vehicles[id]).toMatchObject({ number: run.number, load: 0 });
  const entries = [s, port.state].flatMap((st) => st.ledger.entries);
  expect(
    entries.filter(
      (e) => e.category === 'Fracht' && e.text.includes(run.number),
    ),
  ).toHaveLength(1);
  expect(entries.filter((e) => e.ref?.startsWith('zugbildung:'))).toHaveLength(
    0,
  );
  expect(s.vehicles[id].mileage).toBeGreaterThan(before);
  expect(r.transfers.map((t) => t.phase)).toEqual(['entered', 'entered']);
  expect(r.transfers[1].train.cargo).toEqual([]);
  expect(order.delivered).toBeCloseTo(8);
  expect(run.reserved).toBe(false);
}, 30000);

it('führt den Bezirk nach Rückkehr des Holzzugs weiter', () => {
  const r = districtPreview();
  const s = r.home.state;
  applyCommand(s, { type: 'regionalFreight', action: 'send' });
  advance(r, 'empty');
  applyCommand(s, { type: 'regionalFreight', action: 'return' });
  advance(r, 'home');
  const before = s.time;
  applyCommand(s, { type: 'pause' });
  advanceFreightRegion(r);
  expect(s.time).toBeGreaterThan(before);
  expect(r.port.state.time).toBe(s.time);
});
