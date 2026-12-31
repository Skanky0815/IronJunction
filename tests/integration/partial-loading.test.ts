import { describe, expect, it } from 'vitest';
import type { Commodity, GameState, IndustryId } from '../../src/shared/types';
import { validateSave } from '../../src/persistence/save';
import { tickCargo } from '../../src/simulation/cargo';
import { startStation } from '../../src/simulation/district';
import { planEconomy } from '../../src/simulation/economy';
import { storeState } from '../../src/simulation/economy-state';
import { updateTransports } from '../../src/simulation/economy-transport';
import { tickQuarryLoading } from '../../src/simulation/quarry-loading';
import { applyCommand, tick } from '../../src/simulation/engine';
import { loadingZone } from '../../src/simulation/loading-zones';
import { tickParkedCargo } from '../../src/simulation/parked-cargo';
import { loadingSources } from '../../src/simulation/wagon-source';
import { parked } from '../../src/test-levels/kit';
import { level } from '../../src/test-levels/levels/beladen-ab-lager';

const [FIRST, SECOND, LOGS] = ['kauf-1', 'kauf-2', 'kauf-3'];

function work(s: GameState, seconds: number) {
  for (let i = 0; i < seconds; i++) {
    const active = s.consists.find((c) => c.quarry);
    if (active?.quarry?.phase === 'position' && active.target !== null) {
      for (let j = 0; j < 20; j++) tick(s);
      continue;
    }
    s.time++;
    tickQuarryLoading(s, 1);
    tickParkedCargo(s, 1);
    tickCargo(s, 1);
    if (i % 60 === 0) planEconomy(s);
    updateTransports(s);
  }
}

const orderOf = (s: GameState, id: string) =>
  s.orders.find((o) => o.vehicleId === id)!;
const load = (s: GameState, id: string) => s.vehicles[id].load;
const store = (s: GameState, id: IndustryId, commodity: Commodity) =>
  storeState(s, id, commodity)!;

function produce(
  s: GameState,
  amount: number,
  id: IndustryId = 'saw',
  commodity: Commodity = 'Schnittholz',
) {
  const target = store(s, id, commodity);
  target.amount += amount;
  target.produced += amount;
}

function use(s: GameState, amount: number) {
  const logs = store(s, 'saw', 'Rundholz');
  logs.amount -= amount;
  logs.consumed += amount;
}

function assign(s: GameState, vehicleId: string) {
  applyCommand(s, {
    type: 'assignWagonSource',
    vehicleId,
    from: 'saw',
    to: 'westhafen',
    commodity: 'Schnittholz',
  });
  const loco = s.consists.find((c) => c.vehicleIds.includes(vehicleId))!;
  if (!loco.quarry && orderOf(s, vehicleId)?.commodity === 'Schnittholz')
    applyCommand(s, { type: 'cargo', consistId: loco.id });
}

function intact(s: GameState) {
  for (const industry of s.economy.industries)
    for (const x of industry.stores)
      expect(x.amount).toBeGreaterThanOrEqual(-1e-6);
  expect(() => validateSave(structuredClone(s))).not.toThrow();
}

const freightIncome = (s: GameState) =>
  s.ledger.entries
    .filter((e) => e.category === 'Fracht')
    .reduce((sum, e) => sum + e.amount, 0);

describe('Beladen ab jeder Menge', () => {
  it('lädt nur zugewiesene Wagen und verlangt keine Mindestmenge', () => {
    const s = level.build();
    work(s, 900);
    expect(load(s, FIRST)).toBe(0);
    const trains = s.consists.length;
    assign(s, FIRST);
    work(s, 1500);
    expect(load(s, FIRST)).toBeCloseTo(2);
    expect(store(s, 'saw', 'Schnittholz').amount).toBeCloseTo(0);
    expect(s.consists).toHaveLength(trains);
    expect(s.freight).toEqual(level.build().freight);
    intact(s);
  });

  it('wartet am leeren Lager und füllt mit neuer Ware auf', () => {
    const s = level.build();
    assign(s, SECOND);
    work(s, 1500);
    applyCommand(s, {
      type: 'finishLoading',
      orderId: orderOf(s, SECOND).id,
    });
    expect(store(s, 'saw', 'Schnittholz').amount).toBeCloseTo(0);
    work(s, 3);
    assign(s, FIRST);
    work(s, 900);
    expect(load(s, FIRST)).toBe(0);
    intact(s);
    produce(s, 0.5);
    work(s, 900);
    expect(load(s, FIRST)).toBeCloseTo(0.5);
    produce(s, 3);
    work(s, 1800);
    expect(load(s, FIRST)).toBeCloseTo(3.5);
    intact(s);
  });

  it('lädt nach dem Abschließen nicht weiter und gibt den Rest frei', () => {
    const s = level.build();
    assign(s, FIRST);
    work(s, 1500);
    applyCommand(s, {
      type: 'finishLoading',
      orderId: orderOf(s, FIRST).id,
    });
    const order = orderOf(s, FIRST);
    expect(order).toMatchObject({ phase: 'ready' });
    expect(order.amount).toBeCloseTo(2);
    expect(order.plan).toBeUndefined();
    work(s, 3);
    assign(s, SECOND);
    produce(s, 4);
    work(s, 2400);
    expect(load(s, FIRST)).toBeCloseTo(2);
    expect(load(s, SECOND)).toBeCloseTo(4);
    intact(s);
  });

  it('teilt 5 t zwischen zwei Wagen nur einmal auf, auch nach dem Laden', () => {
    const start = level.build();
    produce(start, 3);
    assign(start, FIRST);
    assign(start, SECOND);
    work(start, 600);
    const s = validateSave(structuredClone(start));
    work(s, 2400);
    expect(load(s, FIRST) + load(s, SECOND)).toBeCloseTo(5);
    expect(store(s, 'saw', 'Schnittholz').amount).toBeCloseTo(0);
    intact(s);
  });

  it('gibt beim Storno nur den ungeladenen Anteil frei', () => {
    const s = level.build();
    assign(s, FIRST);
    work(s, 1500);
    applyCommand(s, {
      type: 'cancelTransport',
      transportId: orderOf(s, FIRST).transportId,
    });
    produce(s, 3);
    work(s, 1500);
    expect(load(s, FIRST)).toBeCloseTo(2);
    expect(store(s, 'saw', 'Schnittholz').amount).toBeCloseTo(3);
    intact(s);
  });
});

describe('Teilentladung', () => {
  it('entlädt 3 t von 8 t, später den Rest, und rechnet jede Tonne einmal ab', () => {
    const s = level.build();
    const before = freightIncome(s);
    work(s, 2400);
    expect(load(s, LOGS)).toBeCloseTo(5);
    const part = freightIncome(s) - before;
    expect(part).toBeGreaterThan(0);
    expect(orderOf(s, LOGS)).toMatchObject({ to: 'saw', operation: 'unload' });
    intact(s);
    use(s, 20);
    work(s, 3000);
    expect(load(s, LOGS)).toBeCloseTo(0);
    expect(freightIncome(s) - before).toBeCloseTo((part * 8) / 3, 1);
    intact(s);
  });

  it('hält die Entladung an und setzt sie ohne doppelte Abrechnung fort', () => {
    const s = level.build();
    const before = freightIncome(s);
    use(s, 20);
    work(s, 400);
    const orderId = orderOf(s, LOGS).id;
    const hold = (held: boolean) =>
      applyCommand(s, { type: 'holdUnloading', orderId, held });
    hold(true);
    const held = load(s, LOGS);
    expect(held).toBeGreaterThan(0);
    expect(held).toBeLessThan(8);
    work(s, 900);
    expect(load(s, LOGS)).toBeCloseTo(held);
    intact(s);
    const part = freightIncome(s) - before;
    hold(false);
    work(s, 3000);
    expect(load(s, LOGS)).toBeCloseTo(0);
    expect(freightIncome(s) - before).toBeCloseTo((part * 8) / (8 - held), 0);
    intact(s);
  });
});

describe('Schüttgut', () => {
  function coalWagon(amount: number) {
    const s = startStation('westhafen', false);
    s.time = 10 * 3600;
    const coal = store(s, 'k2', 'Kohle');
    coal.consumed += coal.amount - amount;
    coal.amount = amount;
    s.orders = [];
    s.economy.transports = [];
    s.economy.demands = [];
    const wagon = s.vehicles['wagen-01'];
    wagon.orderId = null;
    wagon.load = 0;
    applyCommand(s, {
      type: 'assignWagonSource',
      vehicleId: wagon.id,
      from: 'k2',
      to: 'g4',
      commodity: 'Kohle',
    });
    const track = orderOf(s, wagon.id).site;
    for (const c of s.consists)
      c.vehicleIds = c.vehicleIds.filter((id) => id !== wagon.id);
    s.consists = s.consists.filter((c) => c.vehicleIds.length);
    const head = loadingZone(s.network, track).high - 1;
    s.consists.push(parked('kohle', [wagon.id], track, head, 'Abgestellt'));
    return s;
  }

  it('belädt Kohle in Westhafen erst mit voller Wagenladung', () => {
    const s = coalWagon(5);
    work(s, 1200);
    expect(load(s, 'wagen-01')).toBe(0);
    produce(s, 10, 'k2', 'Kohle');
    work(s, 4800);
    expect(load(s, 'wagen-01')).toBeCloseTo(15);
    expect(orderOf(s, 'wagen-01').phase).toBe('ready');
  });

  it('reserviert Schotter in Falkenried erst als volle Ladung', () => {
    const s = level.build();
    applyCommand(s, {
      type: 'assignWagonSource',
      vehicleId: 'wagen-01',
      from: 'mine',
      to: 'lindenau',
      commodity: 'Schotter',
    });
    expect(orderOf(s, 'wagen-01')).toMatchObject({ amount: 5, plan: 15 });
    produce(s, 12, 'mine', 'Schotter');
    work(s, 61);
    expect(orderOf(s, 'wagen-01').amount).toBeCloseTo(15);
    expect(orderOf(s, 'wagen-01').plan).toBeUndefined();
    intact(s);
  });
});

describe('Beladebetrieb wählen', () => {
  it('bietet nur passende Waren an und lehnt andere Wagen ab', () => {
    const s = level.build();
    const sources = (id: string) => loadingSources(s, s.vehicles[id]);
    expect(sources(FIRST)).toMatchObject([
      { from: 'saw', to: 'lindenau', commodity: 'Schnittholz', stock: 2 },
      { from: 'saw', to: 'westhafen', commodity: 'Schnittholz', stock: 2 },
    ]);
    expect(sources(LOGS)).toEqual([]);
    expect(sources('wagen-04')).toEqual([]);
    assign(s, 'wagen-04');
    expect(orderOf(s, 'wagen-04')?.from).not.toBe('saw');
  });
});
