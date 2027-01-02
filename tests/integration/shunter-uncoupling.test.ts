import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { validateSave } from '../../src/persistence/save';
import {
  shunterWagon,
  uncouplingTimes,
} from '../../src/simulation/shunter-uncoupling';
import { locate } from '../../src/simulation/track';

const CONFIRM = 'Wagen abgestellt. Fritz ist wieder auf der Bühne.';

function yard() {
  const s = createWorld();
  const c = s.consists.find((x) => x.id === 'c1')!;
  const wagons = s.consists.find((x) => x.id === 'c3')!;
  c.vehicleIds = [...wagons.vehicleIds, ...c.vehicleIds];
  s.consists = s.consists.filter((x) => x !== wagons);
  c.movementMode = 'shunt';
  return { s, c };
}

const loco = (s: GameState) =>
  s.consists.find((x) => x.vehicleIds.includes('lok-01'))!;
const confirmations = (s: GameState) =>
  s.events.filter((e) => e.message === CONFIRM);
const run = (s: GameState, seconds: number) => {
  for (let i = 0; i < seconds * 20; i++) tick(s);
};
const split = (s: GameState, after: number, automatic = false) =>
  applyCommand(s, { type: 'split', consistId: loco(s).id, after }, automatic);

describe('Rangierer kuppelt sichtbar ab (#251)', () => {
  it('trennt erst an der Trennstelle und meldet sich nach dem Aufsteigen einmal', () => {
    const { s, c } = yard();
    const first = c.vehicleIds[0];
    const next = c.vehicleIds[1];
    expect(shunterWagon(s, c)?.id).toBe(first);
    split(s, 1);
    const u = c.uncoupling!;
    expect(u).toMatchObject({
      after: 1,
      fromId: first,
      wagonId: next,
      split: false,
    });
    const t = uncouplingTimes(u);
    expect(t.total).toBeGreaterThan(t.split);
    run(s, t.split - 0.5);
    expect(loco(s).vehicleIds).toContain(first);
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
    run(s, 1);
    expect(loco(s).vehicleIds).not.toContain(first);
    expect(loco(s).uncoupling?.split).toBe(true);
    expect(confirmations(s)).toHaveLength(0);
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
    run(s, t.total - t.split);
    expect(loco(s).uncoupling).toBeUndefined();
    const done = confirmations(s);
    expect(done).toHaveLength(1);
    expect(done[0].radio).toMatchObject({
      speaker: 'fritz-mertens',
      notice: true,
    });
    expect(shunterWagon(s, loco(s))).toMatchObject({
      id: next,
      end: s.vehicles[next].facing,
    });
    run(s, 30);
    expect(confirmations(s)).toHaveLength(1);
  });

  it('merkt erst nach dem Trennen ein Ziel vor und fährt erst nach dem Aufsteigen', () => {
    const { s, c } = yard();
    split(s, 1);
    const t = uncouplingTimes(c.uncoupling!);
    const tryDrive = () => {
      const kept = loco(s);
      const front = locate(s.network, kept.path, kept.head);
      applyCommand(s, {
        type: 'driveTo',
        consistId: kept.id,
        edgeId: front.edgeId,
        distance: front.distance - 30 * front.direction,
      });
      expect(kept.target).toBeNull();
      expect(kept.journey).toBeUndefined();
      expect(kept.speed).toBe(0);
    };
    run(s, 2);
    tryDrive();
    expect(s.events.at(-1)?.message).toContain(
      'bis Fritz wieder auf der Bühne ist',
    );
    expect(loco(s).uncoupling?.nextGoal).toBeUndefined();
    applyCommand(s, { type: 'reverse', consistId: loco(s).id });
    expect(s.events.at(-1)?.message).toContain(
      'bis Fritz wieder auf der Bühne ist',
    );
    run(s, t.split - 2 + 0.5);
    expect(loco(s).uncoupling?.split).toBe(true);
    tryDrive();
    expect(loco(s).uncoupling?.nextGoal).toBeDefined();
    expect(s.reservations.some((r) => r.consistId === loco(s).id)).toBe(false);
    const restored = validateSave(JSON.parse(JSON.stringify(s)));
    expect(restored).toEqual(s);
    run(restored, t.total - t.split);
    expect(loco(restored).uncoupling).toBeUndefined();
    expect(confirmations(restored)).toHaveLength(1);
    expect(loco(restored).target).not.toBeNull();
  });

  it('trennt automatische Dienste und Wagen ohne Trittanker sofort', () => {
    const auto = yard();
    const first = auto.c.vehicleIds[0];
    split(auto.s, 1, true);
    expect(auto.c.uncoupling).toBeUndefined();
    expect(loco(auto.s).vehicleIds).not.toContain(first);
    const { s, c } = yard();
    s.vehicles[c.vehicleIds[0]].model = 'Prüfwagen ohne Trittanker';
    expect(shunterWagon(s, c)).toBeNull();
    const before = c.vehicleIds.length;
    split(s, 1);
    expect(c.uncoupling).toBeUndefined();
    expect(c.vehicleIds).toHaveLength(1);
    expect(loco(s).vehicleIds).toHaveLength(before - 1);
    expect(confirmations(s)).toHaveLength(0);
  });

  it('wartet im Rangierauftrag, bis der Rangierer wieder auf der Bühne steht', () => {
    const { s, c } = yard();
    const first = c.vehicleIds[0];
    const front = locate(s.network, c.path, c.head);
    applyCommand(s, {
      type: 'planShunting',
      locomotiveId: 'lok-01',
      steps: [
        { kind: 'detach', wagonIds: [first], label: 'Abstellen' },
        {
          kind: 'drive',
          edgeId: front.edgeId,
          distance: front.distance - 60 * front.direction,
          label: 'Vorziehen',
        },
      ],
    });
    applyCommand(s, { type: 'startShunting', locomotiveId: 'lok-01' });
    run(s, 1);
    const t = uncouplingTimes(loco(s).uncoupling ?? c.uncoupling!);
    run(s, t.total - 2);
    expect(loco(s).speed).toBe(0);
    expect(confirmations(s)).toHaveLength(0);
    run(s, 5);
    expect(confirmations(s)).toHaveLength(1);
    run(s, 5);
    expect(loco(s).speed).toBeGreaterThan(0);
  });

  it('geht zur Lok und steigt auf ihre Leiter, wenn kein Wagen mehr dran ist', () => {
    const { s, c } = yard();
    const wagons = c.vehicleIds.length - 1;
    split(s, wagons);
    const u = c.uncoupling!;
    expect(u.wagonId).toBe('lok-01');
    expect(u.back).toBeGreaterThan(0);
    run(s, uncouplingTimes(u).total + 1);
    const lz = loco(s);
    expect(lz.vehicleIds).toEqual(['lok-01']);
    expect(lz.uncoupling).toBeUndefined();
    expect(shunterWagon(s, lz)).toMatchObject({ id: 'lok-01', end: u.end });
    expect(confirmations(s)).toHaveLength(1);
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });

  it('fährt auf der Leiter einer allein rangierenden T 3 mit', () => {
    const s = createWorld();
    const lz = s.consists.find((x) => x.id === 'c1')!;
    lz.movementMode = 'shunt';
    expect(shunterWagon(s, lz)?.id).toBe('lok-01');
  });

  it('kuppelt erst nach dem Gang zur Kuppelstelle an und steigt am Ende auf', async () => {
    const { scenarios } = await import('../helpers/scenarios');
    const s = scenarios.t3BeforeWagonsOnGl2();
    s.paused = false;
    const c = loco(s);
    c.movementMode = 'shunt';
    applyCommand(s, { type: 'couple', consistId: c.id });
    const u = c.uncoupling!;
    expect(u).toMatchObject({ kind: 'couple', split: false });
    expect(c.vehicleIds).toEqual(['lok-01']);
    const t = uncouplingTimes(u);
    run(s, t.split - 0.5);
    expect(c.vehicleIds).toEqual(['lok-01']);
    applyCommand(s, { type: 'reverse', consistId: c.id });
    expect(s.events.at(-1)?.message).toContain(
      'bis Fritz wieder auf der Bühne ist',
    );
    run(s, 1);
    expect(c.vehicleIds).toHaveLength(4);
    expect(c.uncoupling?.split).toBe(true);
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
    run(s, uncouplingTimes(c.uncoupling!).total);
    expect(c.uncoupling).toBeUndefined();
    expect(
      s.events.filter((e) => e.message.startsWith('Wagen angekuppelt')),
    ).toHaveLength(1);
    expect(shunterWagon(s, c)?.id).toBe(u.wagonId);
    expect(u.wagonId).not.toBe('lok-01');
  });

  it('speichert Fritz auf dem direkten Weg zurück zur Trennstelle', async () => {
    const { scenarios } = await import('../helpers/scenarios');
    const s = scenarios.t3BeforeWagonsOnGl2();
    s.paused = false;
    const c = loco(s);
    c.movementMode = 'shunt';
    applyCommand(s, { type: 'couple', consistId: c.id });
    run(s, uncouplingTimes(c.uncoupling!).out + 4);
    split(s, 2);
    expect(c.uncoupling?.startAlong).toBeDefined();
    const restored = validateSave(JSON.parse(JSON.stringify(s)));
    expect(restored).toEqual(s);
    const corrupt = structuredClone(s);
    loco(corrupt).uncoupling!.startAlong = -1;
    expect(() => validateSave(corrupt)).toThrow(/Rangierers/);
    run(restored, uncouplingTimes(c.uncoupling!).total);
    expect(loco(restored).vehicleIds).toHaveLength(2);
    expect(confirmations(restored)).toHaveLength(1);
  });
});
