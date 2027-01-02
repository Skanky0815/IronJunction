import { expect, it } from 'vitest';
import { validateSave } from '../../src/persistence/save';
import type { GameState } from '../../src/shared/types';
import { tickCargo } from '../../src/simulation/cargo';
import { planEconomy } from '../../src/simulation/economy';
import { tickProduction } from '../../src/simulation/economy-production';
import { stock } from '../../src/simulation/economy-state';
import { applyCommand } from '../../src/simulation/engine';
import { freightPlan } from '../../src/simulation/level-freight';
import { parked } from '../../src/simulation/level-kit';
import { mixedReason } from '../../src/simulation/mixed-passenger';
import { tickParkedCargo } from '../../src/simulation/parked-cargo';
import { startRegion } from '../../src/simulation/region-start';
import { scheduledMovement } from '../../src/simulation/scheduled-movement';
import { changeServiceDay } from '../../src/simulation/day-end';
import { DAY } from '../../src/simulation/service-day';
import { locate } from '../../src/simulation/track';
import { rotateRegion } from '../../src/simulation/region-slots';
import { tickStamping } from '../../src/simulation/stamp-deadline';

function work(s: GameState, minutes: number) {
  for (let i = 0; i < minutes; i++) {
    s.time += 60;
    tickProduction(s, 60);
    planEconomy(s);
    tickParkedCargo(s, 60);
    tickCargo(s, 60);
  }
}

function loading(commodity: 'Getreidesäcke' | 'Kartoffeln' | 'Rundholz') {
  const s = startRegion('kleinwalde', true);
  expect(freightPlan(s).demand).toBe('stock');
  const timber = commodity === 'Rundholz';
  const vehicleId =
    commodity === 'Getreidesäcke'
      ? 'wagen-05'
      : timber
        ? 'reserve-kleinwalde-60404'
        : 'reserve-kleinwalde-60405';
  if (vehicleId === 'wagen-05') {
    const train = s.consists.find((c) => c.vehicleIds.includes(vehicleId))!;
    train.vehicleIds.splice(train.vehicleIds.indexOf(vehicleId), 1);
    s.consists.push(
      parked('abgestellt-05', [vehicleId], 'kwRamp', 20, 'Bereit'),
    );
  }
  const c = s.consists.find((c) => c.vehicleIds.includes(vehicleId))!;
  c.head = timber ? s.network.edges.loading.geometry.length - 2 : 20;
  const from = timber ? 'kwLogs' : 'kwRamp';
  expect(
    s.economy.transports.some(
      (t) => t.from === from && t.commodity === commodity,
    ),
  ).toBe(true);
  applyCommand(s, {
    type: 'assignWagonSource',
    vehicleId,
    commodity,
    from,
    to: 'lindenau',
  });
  const o = s.orders.find((o) => o.vehicleId === vehicleId)!;
  return { s, c, o, v: s.vehicles[vehicleId] };
}

it('lädt an der Rampe zunächst 8 t und die laufende Produktion bis 15 t', () => {
  const { s, o, v } = loading('Getreidesäcke');
  expect(o).toMatchObject({ amount: 8, plan: 15, to: 'oststadt' });
  work(s, 30);
  expect(v.load).toBeCloseTo(8);
  expect(o.phase).not.toBe('ready');
  work(s, 93);
  expect(v.load).toBeCloseTo(10);
  expect(stock(s, 'kwRamp', 'Getreidesäcke')).toBeCloseTo(0);
  work(s, 300);
  expect(v.load).toBeCloseTo(15);
  expect(o.phase).toBe('ready');
  expect(o.plan).toBeUndefined();
  expect(s.vehicles['reserve-kleinwalde-60404'].load).toBe(0);
});

it('belässt einen Wagen in der Ladezone ohne Zuweisung leer', () => {
  const s = startRegion('kleinwalde');
  const id = 'reserve-kleinwalde-60405';
  s.consists.find((c) => c.vehicleIds.includes(id))!.head = 20;
  work(s, 30);
  expect(s.vehicles[id]).toMatchObject({ load: 0, orderId: null });
  expect(stock(s, 'kwRamp', 'Getreidesäcke')).toBe(8);
});

it.each(['Kartoffeln', 'Rundholz'] as const)(
  'nimmt %s erst nach Abschluss mit und liefert die Teilmenge einmal ab',
  (commodity) => {
    const { s, c, o, v } = loading(commodity);
    const fleet = Object.keys(s.vehicles).sort();
    work(s, 30);
    expect(v.load).toBeCloseTo(commodity === 'Kartoffeln' ? 8 : 12);
    const r = s.scheduledRuns!.find((r) => r.number === 1406)!;
    const train = s.consists.find((t) => t.id === r.consistId)!;
    const incoming = train.vehicleIds.splice(-3);
    const group = {
      ...c,
      path: [{ edgeId: 'loading', direction: 1 as const }],
      head: 50,
      vehicleIds: incoming,
    };
    s.consists[s.consists.indexOf(c)] = group;
    train.vehicleIds.push(v.id);
    r.phase = 'preparing';
    expect(mixedReason(s, r, train)).toBeTruthy();
    applyCommand(s, { type: 'finishLoading', orderId: o.id });
    expect(mixedReason(s, r, train)).toBeNull();
    expect(mixedReason({ ...s, time: 18 * 3600 }, r, train)).toContain(
      'Verladung',
    );
    s.time = 10 * 3600;
    const before = stock(s, o.to, commodity);
    const amount = v.load;
    r.phase = 'outbound';
    scheduledMovement(s, r, train).outside!();
    expect(stock(s, o.to, commodity)).toBeCloseTo(before + amount);
    expect(v.load).toBe(0);
    expect(v.orderId).toBeNull();
    expect(train.vehicleIds.at(-1)).toBe(v.id);
    expect(s.consists.flatMap((x) => x.vehicleIds).sort()).toEqual(fleet);
    expect(r.visit).toBe(2);
  },
);

it('führt für die Umläufe und den Folgetag eigene Stempel und Abrechnungen', () => {
  const s = startRegion('kleinwalde');
  const r = s.scheduledRuns!.find((r) => r.number === 1406)!;
  const c = s.consists.find((c) => c.id === r.consistId)!;
  const first = r.slot;
  for (let i = 0; i < 10; i++) {
    s.time = r.departure + 1;
    c.train = { category: 'P', number: r.returnNumber! };
    r.phase = 'departing';
    r.arrivals[r.slot] = r.arrival;
    const observe = scheduledMovement(s, r, c).observe!;
    const front = locate(s.network, c.path, c.head);
    observe(front);
    c.speed = 1;
    observe(front);
    observe(front);
    c.speed = 0;
    const e = s.timetable.entries.at(-1)!;
    expect(e.departure).toBe(s.time);
    expect(e.arrival).toBe(r.arrival);
    expect(s.timetable.entries).toHaveLength(i + 1);
    if (i === 0) {
      s.time += 3601;
      tickStamping(s);
      expect(e.stampPenalty).toBe('forgotten');
    } else {
      const stamp = {
        type: 'stampTrain',
        service: r.service,
        number: e.number,
      } as const;
      applyCommand(s, stamp);
      applyCommand(s, stamp);
      expect(e.stamped).toBe(s.time);
    }
    const done = r.slot >= first + DAY;
    rotateRegion(s, c, r);
    if (!done && r.slot >= first + DAY) {
      s.time = 21 * 3600;
      changeServiceDay(s);
    }
    if (done) {
      expect(
        s.ledger.entries.filter((e) => e.category === 'Zugleistung'),
      ).toHaveLength(i);
      expect(
        validateSave(JSON.parse(JSON.stringify(s))).timetable.entries,
      ).toEqual(s.timetable.entries);
      return;
    }
  }
  throw Error('Kein Umlauf am Folgetag');
});
