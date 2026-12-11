import { settleShunter } from '../helpers/uncouple';
import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { couplerPoints } from '../../src/simulation/couplers';
import { vehiclePoses } from '../../src/simulation/track';
import { scenarios } from '../helpers/scenarios';

function poses(s: GameState) {
  return Object.fromEntries(
    vehiclePoses(s).map((p) => [p.id, { x: p.x, y: p.y }]),
  );
}

function samePoses(a: ReturnType<typeof poses>, b: ReturnType<typeof poses>) {
  expect(Object.keys(a).sort()).toEqual(Object.keys(b).sort());
  for (const id of Object.keys(a)) {
    expect(a[id].x).toBeCloseTo(b[id].x, 6);
    expect(a[id].y).toBeCloseTo(b[id].y, 6);
  }
}

function couplePoints(s: GameState) {
  return couplerPoints(s).filter((p) => p.kind === 'couple');
}

function lok(s: GameState) {
  return s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
}

describe('coupler points', () => {
  it('offers the touching wagons as a couple point at the locomotive front', () => {
    const s = scenarios.t3BeforeWagonsOnGl2();
    const [point] = couplePoints(s);
    expect(couplePoints(s)).toHaveLength(1);
    expect(point.command).toEqual({ type: 'couple', consistId: lok(s).id });
    const before = poses(s);
    applyCommand(s, point.command);
    settleShunter(s);
    expect(lok(s).vehicleIds).toHaveLength(4);
    samePoses(poses(s), before);
    expect(couplePoints(s)).toHaveLength(0);
    const own = couplerPoints(s).filter((p) =>
      p.consistIds.includes(lok(s).id),
    );
    expect(own.map((p) => p.key)).toEqual([
      `split:${lok(s).id}:1`,
      `split:${lok(s).id}:2`,
      `split:${lok(s).id}:3`,
    ]);
  });

  it('splits at exactly the clicked joint and offers it again for coupling', () => {
    const s = scenarios.t3BeforeWagonsOnGl2();
    applyCommand(s, couplePoints(s)[0].command);
    settleShunter(s);
    const joint = couplerPoints(s).find((p) => p.key.endsWith(':2'))!;
    applyCommand(s, joint.command);
    settleShunter(s);
    for (let i = 0; i < 20 * 120 && s.consists.some((c) => c.uncoupling); i++)
      tick(s);
    expect(lok(s).vehicleIds).toHaveLength(2);
    const [again] = couplePoints(s);
    expect(again.x).toBeCloseTo(joint.x, 6);
    expect(again.y).toBeCloseTo(joint.y, 6);
  });

  it('couples at the locomotive rear without changing its direction or position', () => {
    const s = scenarios.t3BeforeWagonsOnGl2();
    applyCommand(s, { type: 'reverse', consistId: lok(s).id });
    const head = lok(s).vehicleIds[0];
    const [point] = couplePoints(s);
    expect(point.command).toEqual({
      type: 'couple',
      consistId: lok(s).id,
      at: 'rear',
    });
    const before = poses(s);
    applyCommand(s, point.command);
    settleShunter(s);
    expect(lok(s).vehicleIds).toHaveLength(4);
    expect(lok(s).vehicleIds[0]).toBe(head);
    samePoses(poses(s), before);
  });

  it('keeps the existing rules: no coupling from a distance', () => {
    const s = scenarios.t3BeforeWagonsOnGl2();
    const wagons = s.consists.find((c) => c !== lok(s))!;
    wagons.head -= 1;
    expect(couplePoints(s)).toHaveLength(0);
    applyCommand(s, { type: 'couple', consistId: lok(s).id });
    expect(lok(s).vehicleIds).toHaveLength(1);
    expect(s.events.at(-1)?.message).toContain('Kein kuppelbarer Verband');
  });
});
