import { loadingWorld } from '../../src/test-levels/loading-world';
import { describe, expect, it } from 'vitest';
import type { Consist, GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { FREIGHT_BAGGAGE } from '../../src/simulation/freight-fleet';
import { locate, occupancy } from '../../src/simulation/track';
import { pullOutZoneAt } from '../../src/simulation/pull-out-zones';
import { validateSave } from '../../src/persistence/save';
import { setRoute } from '../helpers/manual-routes';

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

const loco = (s: GameState) =>
  s.consists.find((c) => c.id === s.freight!.consistId)!;
const parkedPw = (s: GameState) =>
  s.consists.find((c) => c.vehicleIds.includes(FREIGHT_BAGGAGE))!;
const front = (s: GameState, c: Consist) => locate(s.network, c.path, c.head);
const where = (c: Consist) => ({ path: c.path, head: c.head });

function park(c: Consist, edgeId: string, head: number) {
  c.path = [{ edgeId, direction: 1 }];
  c.head = head;
}

function bystanders(s: GameState) {
  return s.consists.filter(
    (c) =>
      !c.offstage &&
      c.id !== s.freight!.consistId &&
      !c.vehicleIds.includes(FREIGHT_BAGGAGE),
  );
}

function noOverlaps(s: GameState) {
  const parts = occupancy(s);
  for (const a of parts)
    for (const b of parts)
      if (a.consistId !== b.consistId && a.edgeId === b.edgeId)
        expect(a.high <= b.low + 1e-6 || b.high <= a.low + 1e-6).toBe(true);
}

describe('Übergabe umfährt den Pw nach Ziel (#290)', () => {
  it('zielt nach dem Abstellen auf das westliche Ausziehgleis und wählt nach dem Halt dort nur einen neuen Weg', () => {
    const s = automaticFreight();
    runTo(s, (s) => s.freight!.phase === 'pwBypass');
    const c = loco(s);
    const at = front(s, c);
    expect(c.target).toBeNull();
    expect(pullOutZoneAt(s.network, at.edgeId, at.distance)?.signalId).toBe(
      'SpW',
    );
    const { holding, bypass } = s.freight!.pwTurnTracks!;
    const pw = parkedPw(s);
    const pwAt = where(pw);
    const blocker = bystanders(s).find((x) =>
      occupancy(s).some((o) => o.consistId === x.id && o.edgeId === 'g2'),
    )!;
    park(blocker, bypass, 300);
    const blockerAt = where(blocker);
    const used = new Set<string>();
    for (let i = 0; i < 20 * 900 && s.freight!.phase !== 'pwLeaving'; i++) {
      tick(s);
      if (s.freight!.phase === 'pwCoupling') break;
      used.add(front(s, loco(s)).edgeId);
      if (i % 100 === 0) noOverlaps(s);
    }
    expect(used.has(bypass)).toBe(false);
    expect(s.freight!.pwTurnTracks!.holding).toBe(holding);
    expect(s.freight!.pwTurnTracks!.bypass).not.toBe(bypass);
    expect(where(parkedPw(s))).toEqual(pwAt);
    expect(where(blocker)).toEqual(blockerAt);
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
    runTo(s, (s) => s.freight!.phase === 'pwLeaving', 20 * 900);
    expect(loco(s).vehicleIds).toContain(FREIGHT_BAGGAGE);
    expect(where(blocker)).toEqual(blockerAt);
  });

  it('nimmt kein freies Gleis ohne Weg zum anderen Pw-Ende und setzt ohne Neustart fort', () => {
    const s = automaticFreight();
    runTo(s, (s) => s.freight!.phase === 'pwBypass');
    const { holding } = s.freight!.pwTurnTracks!;
    const through = ['g0', 'g1', 'g2', 'g3', 'g4'].filter((g) => g !== holding);
    const others = bystanders(s);
    const saved = others.map((c) => ({ c, ...where(c) }));
    others.forEach((c, i) => park(c, through[i % through.length], 200));
    expect(occupancy(s).some((o) => o.edgeId === 'goodsShed')).toBe(false);
    const c = loco(s);
    const before = front(s, c);
    for (let i = 0; i < 20 * 120; i++) tick(s);
    expect(s.freight!.phase).toBe('pwBypass');
    expect(s.freight!.waitReason).toContain('Kein freier Weg');
    expect(front(s, c)).toEqual(before);
    for (const { c: other, path, head } of saved)
      Object.assign(other, { path, head });
    const used = new Set<string>();
    for (let i = 0; i < 20 * 900 && s.freight!.phase !== 'pwLeaving'; i++) {
      tick(s);
      used.add(front(s, loco(s)).edgeId);
    }
    expect(s.freight!.phase).toBe('pwLeaving');
    expect(used.has('goodsShed')).toBe(false);
  });
});

describe('Manöver ohne Pw folgen derselben Wegwahl (#290)', () => {
  function blockedShunter(mode: 'automatic' | 'manual') {
    const s = createWorld();
    applyCommand(s, { type: 'interlockingMode', mode });
    const c = s.consists[0];
    const wagons = s.consists.filter((x) => x !== c && !x.offstage);
    park(wagons[0], 'g1', 300);
    applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'shunt' });
    applyCommand(s, {
      type: 'driveTo',
      consistId: c.id,
      edgeId: 'de',
      distance: 100,
    });
    return { s, c };
  }

  it('behält im manuellen Stellwerk das Ziel und folgt der vom Fdl gestellten Rangierfahrstraße', () => {
    const { s, c } = blockedShunter('manual');
    const goal = { ...c.journey! };
    const points = () => s.network.switches.map((sw) => sw.active);
    const untouched = points();
    const start = front(s, c);
    for (let i = 0; i < 20 * 60; i++) tick(s);
    expect(points()).toEqual(untouched);
    expect(front(s, c).edgeId).toBe(start.edgeId);
    const passed = new Set<string>();
    let last = '';
    for (let i = 0; i < 20 * 900 && c.journey; i++) {
      tick(s);
      passed.add(front(s, c).edgeId);
      if (c.journey) expect(c.journey).toEqual(goal);
      const signal = c.signalWait?.signalId;
      if (!signal || c.status === last) continue;
      last = c.status;
      if (!setRoute(s, signal, 'g0') && !setRoute(s, signal, 'de'))
        setRoute(s, signal);
    }
    expect(front(s, c).edgeId).toBe('de');
    expect(passed.has('g0')).toBe(true);
    expect(passed.has('g1')).toBe(false);
  });
});
