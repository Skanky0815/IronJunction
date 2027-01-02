import { automaticConsist } from '../../src/simulation/freight';
import { expect, it } from 'vitest';
import { validateSave } from '../../src/persistence/save';
import type { GameState } from '../../src/shared/types';
import { coalCraneGoal } from '../../src/simulation/coal-crane-goal';
import {
  depotTasks,
  districtReturnReason,
} from '../../src/simulation/district-duty';
import { advanceDistrictFreight } from '../../src/simulation/district-freight';
import { applyCommand, tick } from '../../src/simulation/engine';
import { parked } from '../../src/simulation/level-kit';
import { receivingYard } from '../../src/simulation/port-yard';
import { startRegion } from '../../src/simulation/region-start';
import { DAY } from '../../src/simulation/service-day';
import { locate } from '../../src/simulation/track';
import { transferFormation } from '../../src/simulation/transfer-formation';
import { tickTransfers } from '../../src/simulation/transfer-run';
import { lineTrainOf } from '../../src/simulation/virtual-line';
import { waterCraneGoal } from '../../src/simulation/water-crane-goal';
import { districtReturnPreview } from '../../src/test-levels/levels/region-uebergabe';
import { afterDistrictImports, allVehicles } from '../helpers/collection';
import { runFor } from '../helpers/distribution-yard';

const reload = (s: GameState) => validateSave(JSON.parse(JSON.stringify(s)));
const first = (s: GameState) => s.region!.district!.trains[0];

function offered(number: number) {
  const s = startRegion('westhafen', false);
  const plan = s.region!.district!;
  plan.trains = plan.trains.filter((t) => t.number === number);
  const peer = first(s).calls.at(-2)!;
  s.time = peer.time - 1;
  advanceDistrictFreight(s, s);
  expect(first(s).visit).toBeUndefined();
  s.time = peer.time;
  advanceDistrictFreight(s, s);
  tickTransfers(s);
  return s;
}

it.each([6102, 6101])(
  'führt Dg %i erst nach Zustimmung über den Block bis ins Gütergleis',
  (number) => {
    const s = reload(offered(number));
    const t = first(s);
    const trip = s.transfers.trips[0];
    const c = s.consists.find((c) => c.id === trip.consistId)!;
    const fleet = Object.keys(s.vehicles);
    const ids = [...c.vehicleIds];
    expect(c.offstage).toBeTruthy();
    expect(c.train).toEqual({ category: 'Dg', number });
    expect(ids[0]).toBe(t.visit!.locomotiveId);
    expect(ids.slice(2)).toEqual(t.wagons.map((w) => w.vehicleId));
    expect(lineTrainOf(s, c.id)).toBeFalsy();
    expect(t.wagons.some((w) => w.transport || w.destination)).toBe(false);
    applyCommand(s, { type: 'grantDispatch', consistId: c.id });
    tickTransfers(s);
    expect(lineTrainOf(s, c.id)?.direction).toBe('inbound');
    expect(t.arrived).toBeUndefined();
    expect(c.offstage).toBeTruthy();
    s.interlockingMode = 'automatic';
    s.paused = false;
    expect(
      runFor(s, () => t.arrived !== undefined, 35),
      trip.waitReason,
    ).toBe(true);
    tick(s);
    expect(c.offstage).toBeFalsy();
    expect(c.train).toBeUndefined();
    expect(c.movementMode).toBe('shunt');
    expect(automaticConsist(s, c)).toBe(false);
    expect(receivingYard(s).tracks).toContain(
      locate(s.network, c.path, c.head).edgeId,
    );
    expect(c.vehicleIds).toEqual(ids);
    expect(t.wagons.some((w) => w.transport)).toBe(true);
    expect(depotTasks(s, t)).toEqual(['Kohle fassen', 'Wasser fassen']);
    allVehicles(reload(s), fleet);
  },
  120000,
);

it('behält offene Dg über Nacht ohne sie noch einmal anzubieten', () => {
  const s = afterDistrictImports('westhafen', false);
  const plan = s.region!.district!;
  const engines = plan.trains.map((t) => t.visit!.locomotiveId);
  plan.reserve.Kohle = (plan.reserve.Kohle ?? 0) + 300;
  s.time += DAY;
  advanceDistrictFreight(s, s);
  const mixed = plan.trains.filter((t) => [6101, 6102].includes(t.number));
  expect(mixed.map((t) => t.visit?.locomotiveId)).toEqual(engines);
  allVehicles(s);
});

it('erkennt eine vertauschte Zuglok im gespeicherten Dg', () => {
  const s = offered(6102);
  first(s).visit!.locomotiveId = 'streckenlok';
  expect(() => reload(s)).toThrow();
});

it('schreibt die Behandlung nur der tatsächlich versorgten Gastlok gut', () => {
  const s = afterDistrictImports('westhafen', false);
  const [a, b] = s.region!.district!.trains;
  const id = a.visit!.locomotiveId;
  const inbound = s.consists.find((c) => c.vehicleIds[0] === id)!;
  inbound.vehicleIds.shift();
  const c = parked('behandlung', [id], 'shed', 80, 'Im Bw');
  s.consists.push(c);
  s.paused = false;
  for (const kind of ['water', 'coal'] as const) {
    const goal =
      kind === 'water'
        ? waterCraneGoal(s, id, 'depot')
        : coalCraneGoal(s, id, 'bw');
    c.head = goal!.distance;
    applyCommand(s, { type: 'service', consistId: c.id, kind });
    expect(a.visit![kind]).toBe(false);
    expect(
      runFor(s, () => a.visit![kind], 10),
      c.status,
    ).toBe(true);
    expect(b.visit![kind]).toBe(false);
  }
  expect(depotTasks(s, a)).toEqual([]);
  s.vehicles[id].condition = 60;
  expect(depotTasks(s, a)).toContain('Wartung im Schuppen');
}, 60000);

it('prüft Behandlung, leere Güterwagen und Rückweg vor der Anmeldung', () => {
  const s = districtReturnPreview();
  const c = s.consists.find((c) => c.id === 'rueckfahrt')!;
  const t = first(s);
  expect(districtReturnReason(s, c, 'rosenburg')).toContain('Großstadt');
  t.visit!.water = false;
  expect(districtReturnReason(s, c, 'grossstadt')).toContain('Wasser');
  t.visit!.water = true;
  const empty = { ...c, vehicleIds: [...c.vehicleIds.slice(0, 2), 'wagen-01'] };
  expect(s.vehicles['wagen-01'].load).toBe(0);
  expect(districtReturnReason(s, empty, 'grossstadt')).toBeNull();
  empty.vehicleIds.pop();
  expect(districtReturnReason(s, empty, 'grossstadt')).toContain('Güterwagen');
});

it('fährt als Dg 6103 zurück, liefert einmal ab und gibt nur Gastfahrzeuge ab', () => {
  const s = districtReturnPreview();
  s.paused = false;
  s.interlockingMode = 'automatic';
  const c = s.consists.find((c) => c.id === 'rueckfahrt')!;
  const t = first(s);
  const visit = t.visit!;
  const fleet = Object.keys(s.vehicles).filter(
    (id) => !c.vehicleIds.includes(id),
  );
  const orders = s.orders.filter((o) => c.vehicleIds.includes(o.vehicleId));
  expect(orders).toHaveLength(4);
  const neighbourId = 'grossstadt';
  const report = transferFormation(s, c, neighbourId, [c.vehicleIds.at(-1)!]);
  expect(report.violations).toEqual([]);
  applyCommand(s, {
    type: 'departTransfer',
    consistId: c.id,
    neighbourId,
    formation: { ...report, acceptViolations: false },
  });
  expect(c.train, s.events.at(-1)?.message).toEqual({
    category: 'Dg',
    number: 6103,
  });
  expect(
    runFor(s, () => !!visit.onward, 35),
    c.status,
  ).toBe(true);
  expect(visit.onward!.map((x) => x.station)).toEqual([
    'grossstadt',
    'Westmark',
  ]);
  const loaded = reload(s);
  loaded.paused = false;
  expect(
    runFor(loaded, () => first(loaded).visit!.completed !== undefined, 20),
  ).toBe(true);
  for (const order of orders) {
    const transport = loaded.economy.transports.find(
      (v) => v.id === order.transportId,
    );
    expect(transport?.delivered).toBe(order.amount);
  }
  expect(loaded.vehicles[visit.locomotiveId]).toBeUndefined();
  expect(loaded.transfers.trips).toHaveLength(0);
  allVehicles(reload(loaded), fleet);
}, 120000);
