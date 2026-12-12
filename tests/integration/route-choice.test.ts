import { loadingWorld } from '../../src/test-levels/loading-world';
import { describe, expect, it } from 'vitest';
import type { Consist, GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { FREIGHT_BAGGAGE } from '../../src/simulation/freight-fleet';
import { locate, occupancy } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';

function automaticFreight() {
  const s = loadingWorld();
  parkShunterInShed(s);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, { type: 'requestFreight' });
  return s;
}

function runTo(s: GameState, done: (s: GameState) => boolean, max = 80000) {
  for (let i = 0; i < max && !done(s); i++) tick(s);
  expect(done(s), JSON.stringify(s.freight)).toBe(true);
}

function park(c: Consist, edgeId: string, head: number) {
  c.path = [{ edgeId, direction: 1 }];
  c.head = head;
}

function noOverlaps(s: GameState) {
  const parts = occupancy(s);
  for (const a of parts)
    for (const b of parts)
      if (a.consistId !== b.consistId && a.edgeId === b.edgeId)
        expect(a.high <= b.low + 1e-6 || b.high <= a.low + 1e-6).toBe(true);
}

describe('Fahrwegwahl nach Ziel im Automatikbetrieb', () => {
  it('wählt nach dem Abstellen des Pw ein anderes Umfahrgleis, wenn das vorgesehene später belegt wird', () => {
    const s = automaticFreight();
    runTo(s, (s) => s.freight!.phase === 'pwClearingWest');
    const turn = { ...s.freight!.pwTurnTracks! };
    const pw = s.consists.find((c) => c.vehicleIds.includes(FREIGHT_BAGGAGE))!;
    const blocker = s.consists.find(
      (c) =>
        c.id !== pw.id &&
        c.id !== s.freight!.consistId &&
        occupancy(s).some(
          (o) =>
            o.consistId === c.id &&
            ['g2', 'g3'].includes(o.edgeId) &&
            o.edgeId !== turn.holding,
        ),
    )!;
    park(blocker, turn.bypass, 300);
    runTo(s, (s) => s.freight!.pwTurnTracks!.bypass !== turn.bypass, 20 * 300);
    expect(s.freight!.pwTurnTracks!.holding).toBe(turn.holding);
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
    for (let i = 0; i < 20 * 900 && s.freight!.phase !== 'pwLeaving'; i++) {
      tick(s);
      if (i % 100 === 0) noOverlaps(s);
    }
    expect(s.freight!.phase).toBe('pwLeaving');
    const loco = s.consists.find((c) => c.id === s.freight!.consistId)!;
    expect(loco.vehicleIds).toContain(FREIGHT_BAGGAGE);
  });

  it('wartet ohne geeignetes Umfahrgleis und setzt fort, sobald eines frei wird', () => {
    const s = automaticFreight();
    runTo(s, (s) => s.freight!.phase === 'pwClearingWest');
    const turn = { ...s.freight!.pwTurnTracks! };
    const others = s.consists.filter(
      (c) =>
        !c.offstage &&
        c.id !== s.freight!.consistId &&
        !c.vehicleIds.includes(FREIGHT_BAGGAGE),
    );
    const free = ['g0', 'g1', 'g2', 'g3', 'g4'].filter(
      (id) => id !== turn.holding,
    );
    const saved = others.map((c) => ({ c, path: c.path, head: c.head }));
    others.forEach((c, i) => park(c, free[i % free.length], 200));
    const loco = s.consists.find((c) => c.id === s.freight!.consistId)!;
    runTo(
      s,
      (s) =>
        s.freight!.waitReason.includes('Kein freier Weg zum anderen Pw-Ende'),
      20 * 300,
    );
    const before = locate(s.network, loco.path, loco.head);
    for (let i = 0; i < 400; i++) tick(s);
    expect(s.freight!.phase).toBe('pwBypass');
    expect(locate(s.network, loco.path, loco.head)).toEqual(before);
    for (const { c, path, head } of saved) Object.assign(c, { path, head });
    runTo(s, (s) => s.freight!.phase === 'pwLeaving', 20 * 900);
  });

  it('fährt eine Rangierfahrt über ein anderes Gleis, wenn der übliche Weg belegt ist', () => {
    const s = createWorld();
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    const loco = s.consists[0];
    const start = locate(s.network, loco.path, loco.head);
    expect(start.edgeId).not.toBe('east');
    const wagons = s.consists.filter((c) => c !== loco && !c.offstage);
    park(wagons[0], 'g1', 300);
    applyCommand(s, {
      type: 'movementMode',
      consistId: loco.id,
      mode: 'shunt',
    });
    applyCommand(s, {
      type: 'driveTo',
      consistId: loco.id,
      edgeId: 'de',
      distance: 100,
    });
    const passed = new Set<string>();
    for (let i = 0; i < 20 * 600 && loco.journey; i++) {
      tick(s);
      passed.add(locate(s.network, loco.path, loco.head).edgeId);
      if (i % 100 === 0) noOverlaps(s);
    }
    expect(locate(s.network, loco.path, loco.head).edgeId).toBe('de');
    expect(passed.has('g1')).toBe(false);
  });
});
