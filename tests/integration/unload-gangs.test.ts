import { loadingWorld } from '../../src/test-levels/loading-world';
import { settleShunter } from '../helpers/uncouple';
import { afterEach, describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { createWorld } from '../../src/simulation/world';
import { COUPLER_GAP, consistLength } from '../../src/simulation/track';
import { industry } from '../../src/simulation/industries';
import {
  PARKED_CARGO_DELAY,
  waitingForGang,
} from '../../src/simulation/parked-cargo';
import {
  gangStatus,
  gangsBusy,
  WAITING_FOR_GANG,
} from '../../src/simulation/unload-gangs';
import { validateSave } from '../../src/persistence/save';
import { sawHead } from '../helpers/saw-zone';
import { coalSupplySetup } from '../helpers/coal-supply';

const WAGONS = ['wagen-04', 'wagen-05', 'wagen-06'];
const saw = industry('saw', createWorld());
const sawGangs = saw.unloadGangs;

afterEach(() => {
  saw.unloadGangs = sawGangs;
});

function run(s: GameState, seconds: number) {
  for (let i = 0; i < seconds * 20; i++) tick(s);
}
const consistOf = (s: GameState, id: string) =>
  s.consists.find((c) => c.vehicleIds.includes(id))!;
const working = (s: GameState) =>
  s.orders
    .filter((o) => WAGONS.includes(o.vehicleId) && o.phase === 'working')
    .map((o) => o.vehicleId);

function parkedAtSaw() {
  const s = loadingWorld();
  const c = consistOf(s, 'wagen-04');
  c.path = [{ edgeId: 'saw', direction: 1 }];
  c.head = sawHead(s);
  run(s, PARKED_CARGO_DELAY + 2);
  return s;
}

describe('Entladekolonnen', () => {
  it('lets two gangs at the sawmill work two different wagons and queues the third', () => {
    const s = parkedAtSaw();
    expect(working(s)).toHaveLength(2);
    expect(new Set(working(s)).size).toBe(2);
    const waiting = s.orders.filter((o) => waitingForGang(s, o));
    expect(waiting).toHaveLength(1);
    expect(consistOf(s, waiting[0].vehicleId).status).toBe(WAITING_FOR_GANG);
    expect(gangStatus(s, 'saw', (o) => waitingForGang(s, o))).toEqual({
      closed: false,
      total: 2,
      busy: 2,
      free: 0,
      waiting: 1,
    });
  });

  it('puts all three wagons to work with three gangs', () => {
    saw.unloadGangs = 3;
    expect(working(parkedAtSaw())).toHaveLength(3);
  });

  it('gives a freed gang to the waiting wagon after an interruption', () => {
    saw.unloadGangs = 1;
    const s = parkedAtSaw();
    const [first] = working(s);
    expect(first).toBeDefined();
    const loco = consistOf(s, 'lok-01');
    const wagons = consistOf(s, first);
    loco.path = [{ edgeId: 'saw', direction: 1 }];
    loco.head = wagons.head - consistLength(s, wagons) - COUPLER_GAP;
    loco.movementMode = 'shunt';
    applyCommand(s, { type: 'couple', consistId: loco.id });
    settleShunter(s);
    expect(gangsBusy(s, 'saw')).toBe(0);
    expect(working(s)).toHaveLength(0);
  });

  it('keeps its gangs apart from the coal siding and survives save and load', () => {
    saw.unloadGangs = 1;
    const s = parkedAtSaw();
    const { s: coal } = coalSupplySetup();
    expect(gangsBusy(s, 'saw')).toBe(1);
    expect(gangsBusy(coal, 'bw')).toBe(0);
    const loaded = validateSave(structuredClone(s));
    run(loaded, 5);
    run(s, 5);
    expect(working(loaded)).toEqual(working(s));
    expect(working(loaded)).toHaveLength(1);
  });

  it('reports the closed siding instead of free gangs', () => {
    const s = createWorld();
    s.time = 23 * 3600;
    expect(gangStatus(s, 'saw', () => false)).toEqual({ closed: true });
  });
});
