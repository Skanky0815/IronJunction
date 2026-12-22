import { describe, expect, it } from 'vitest';
import type { GameState, ShuntStep } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { assignFixtureWagons } from '../../src/test-levels/loading-world';
import { createWorld } from '../../src/simulation/world';
import { validateSave } from '../../src/persistence/save';
import { cargoReason } from '../../src/simulation/cargo';
import { occupancy } from '../../src/simulation/track';

const WAGONS = ['wagen-01', 'wagen-02', 'wagen-03'];

function chain(s: GameState, clearance = 380): ShuntStep[] {
  const mine = s.network.edges.mine.geometry.length;
  return [
    { kind: 'couple', wagonIds: WAGONS, label: 'Om-Gruppe auf Gleis 3' },
    {
      kind: 'drive',
      edgeId: 'mine',
      distance: mine - 10,
      label: 'Schotterwerk',
    },
    { kind: 'detach', wagonIds: WAGONS, label: 'Om-Gruppe abstellen' },
    { kind: 'drive', edgeId: 'g3', distance: clearance, label: 'Gleis 4' },
  ];
}

function noOverlap(s: GameState) {
  const occ = occupancy(s);
  for (const a of occ)
    for (const b of occ)
      if (a.vehicleId < b.vehicleId && a.edgeId === b.edgeId)
        expect(
          Math.min(a.high, b.high) - Math.max(a.low, b.low),
        ).toBeLessThanOrEqual(1e-6);
}

function run(s: GameState, until: (s: GameState) => boolean, limit = 60000) {
  for (let i = 0; i < limit && !until(s); i++) {
    tick(s);
    if (i % 200 === 0) noOverlap(s);
  }
}

function order(s: GameState) {
  return s.shunting.find((o) => o.locomotiveId === 'lok-01')!;
}

function planned(mode: 'automatic' | 'manual' = 'automatic', clearance = 380) {
  const s = createWorld();
  assignFixtureWagons(s);
  applyCommand(s, { type: 'interlockingMode', mode });
  applyCommand(s, {
    type: 'planShunting',
    locomotiveId: 'lok-01',
    steps: chain(s, clearance),
  });
  return s;
}

describe('Rangieraufträge als Kette', () => {
  it('fetches the wagons, pushes them into the gravel works zone, leaves them and clears out', () => {
    const s = planned();
    const fleet = Object.keys(s.vehicles).sort();
    applyCommand(s, { type: 'startShunting', locomotiveId: 'lok-01' });
    run(s, (s) => order(s).current >= 2);
    const copy = validateSave(s);
    run(s, (s) => order(s).status !== 'running');
    run(copy, (s) => order(s).status !== 'running');
    expect(order(s)).toMatchObject({ status: 'done', current: 4 });
    expect(order(copy)).toEqual(order(s));
    expect(s.events.findLast((e) => e.radio)).toMatchObject({
      message:
        'Rangierauftrag erledigt (Ziel: Gleis 4), warte auf Anweisungen.',
      radio: {
        role: 'driver',
        from: expect.stringMatching(/^Otto Krüger · Lok /),
        speaker: 'otto-krueger',
        targets: [{ kind: 'vehicle', id: 'lok-01' }],
      },
    });
    const wagons = s.consists.find((c) => c.vehicleIds.includes('wagen-01'))!;
    expect(wagons.vehicleIds).toEqual(WAGONS);
    for (const id of WAGONS) {
      const o = s.orders.find((o) => o.vehicleId === id)!;
      expect(o.phase).toBe('pending');
      expect(cargoReason(s, o)).toContain('mittleren Auslauf');
      expect(
        occupancy(s)
          .filter((part) => part.vehicleId === id)
          .every((part) => part.edgeId === 'mine'),
      ).toBe(true);
    }
    expect(Object.keys(s.vehicles).sort()).toEqual(fleet);
    expect(validateSave(s)).toEqual(s);
  });

  it('starts under cab control after completing the order', () => {
    const s = planned();
    const locomotiveId = 'lok-01';
    applyCommand(s, { type: 'startShunting', locomotiveId });
    run(s, (s) => order(s).status !== 'running');
    expect(order(s).status).toBe('done');
    const c = s.consists.find((c) => c.vehicleIds.includes(locomotiveId))!;
    const head = c.head;
    for (const action of [
      { kind: 'take' },
      { kind: 'direction', value: s.vehicles[locomotiveId].facing * 75 },
      { kind: 'brake', value: 0 },
      { kind: 'throttle', value: 100 },
    ] as const)
      applyCommand(s, { type: 'cab', locomotiveId, action });
    run(s, () => c.speed > 0, 100);
    expect(c.head).toBeGreaterThan(head);
    expect(order(s).status).toBe('done');
    noOverlap(s);
  });

  it('pauses the return step when parked wagons block the target on track 4', () => {
    const s = planned('automatic', 200);
    applyCommand(s, { type: 'startShunting', locomotiveId: 'lok-01' });
    run(s, (s) => order(s).status !== 'running');
    expect(order(s)).toMatchObject({ status: 'paused', current: 3 });
    expect(
      s.consists.find((c) => c.vehicleIds.includes('lok-01'))?.stopReason,
    ).toBe('occupied');
    noOverlap(s);
  });

  it('keeps the step while a signal shows stop and drives on after clearance', () => {
    const s = planned('manual');
    applyCommand(s, { type: 'startShunting', locomotiveId: 'lok-01' });
    run(s, () => false, 4000);
    expect(order(s)).toMatchObject({ status: 'running', current: 0 });
    expect(order(s).reason).toMatch(/Wartet|Signal|Fahrweg/);
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    run(s, (s) => order(s).current > 0);
    expect(order(s).current).toBe(1);
  });

  it('pauses with a service brake and resumes the interrupted step', () => {
    const s = planned();
    applyCommand(s, { type: 'startShunting', locomotiveId: 'lok-01' });
    run(s, (s) => s.consists[0].speed > 3);
    applyCommand(s, { type: 'pauseShunting', locomotiveId: 'lok-01' });
    const c = s.consists[0];
    expect(c.stopReason).toBe('manual');
    run(s, (s) => s.consists[0].speed === 0, 4000);
    expect(
      s.reservations.some((r) => r.consistId === c.id && r.phase === 'active'),
    ).toBe(false);
    expect(order(s)).toMatchObject({
      status: 'paused',
      current: 0,
      started: false,
    });
    expect(validateSave(s)).toEqual(s);
    applyCommand(s, { type: 'startShunting', locomotiveId: 'lok-01' });
    run(s, (s) => order(s).current > 0);
    expect(order(s).current).toBe(1);
  });

  it('meldet den tatsächlichen Beginn eines Rangierauftrags genau einmal per Funk', () => {
    const starts = (s: GameState) =>
      s.events.filter((e) =>
        e.message.startsWith('Beginne mit dem Rangierauftrag'),
      );
    const s = planned();
    run(s, () => false, 400);
    expect(starts(s)).toHaveLength(0);
    applyCommand(s, { type: 'startShunting', locomotiveId: 'lok-01' });
    run(s, (s) => s.consists[0].speed > 3);
    expect(starts(s)).toHaveLength(1);
    expect(starts(s)[0]).toMatchObject({
      message: 'Beginne mit dem Rangierauftrag, Ziel: Gleis 4.',
      radio: {
        role: 'driver',
        targets: [{ kind: 'vehicle', id: 'lok-01' }],
      },
    });
    applyCommand(s, { type: 'pauseShunting', locomotiveId: 'lok-01' });
    run(s, (s) => s.consists[0].speed === 0, 4000);
    const copy = validateSave(structuredClone(s));
    for (const game of [s, copy]) {
      applyCommand(game, { type: 'startShunting', locomotiveId: 'lok-01' });
      run(game, (g) => order(g).current >= 2);
      expect(starts(game)).toHaveLength(1);
    }
  });

  it('cancels, refuses foreign or broken plans and rejects tampered saves', () => {
    const s = planned();
    applyCommand(s, { type: 'startShunting', locomotiveId: 'lok-01' });
    run(s, (s) => s.consists[0].speed > 3);
    applyCommand(s, { type: 'cancelShunting', locomotiveId: 'lok-01' });
    expect(order(s).status).toBe('cancelled');
    run(s, (s) => s.consists[0].speed === 0, 4000);
    expect(order(s).status).toBe('cancelled');
    applyCommand(s, {
      type: 'planShunting',
      locomotiveId: 'lok-01',
      steps: [],
    });
    expect(s.events.at(-1)?.message).toContain('Ungültige');
    applyCommand(s, {
      type: 'planShunting',
      locomotiveId: 'lok-01',
      steps: [{ kind: 'couple', wagonIds: ['lok-01'], label: 'x' }],
    });
    expect(s.events.at(-1)?.message).toContain('Ungültige');
    const forged = structuredClone(s);
    forged.shunting[0].current = 9;
    expect(() => validateSave(forged)).toThrow('Rangierauftrag');
  });
});
