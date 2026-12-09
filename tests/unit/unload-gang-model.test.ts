import { describe, expect, it } from 'vitest';
import {
  GANG_HALF_LENGTH,
  gangMembers,
  gangParts,
} from '../../src/rendering/unload-gang-model';
import { GOODS_SHED } from '../../src/rendering/village-goods-shed';

describe('Kolonnenszene', () => {
  it('has three workers and one foreman with a clipboard', () => {
    const members = gangMembers('fireman', false);
    expect(members.map((m) => m.role)).toEqual([
      'fireman',
      'fireman',
      'fireman',
      'brakeman',
    ]);
    const ids = gangParts('brakeman', 'logs', false).map((p) => p.id);
    expect(ids).toContain('clipboard');
    expect(ids).toContain('gang:cargo:timber');
  });

  it('keeps every figure off the track, clear of the door and apart', () => {
    for (const [ramp, coal] of [
      [false, false],
      [true, false],
      [false, true],
    ]) {
      const members = gangMembers('brakeman', ramp, coal);
      for (const m of members) {
        expect(m.at.y).toBeGreaterThan(2);
        expect(Math.abs(m.at.x)).toBeGreaterThan(1.2);
        expect(Math.abs(m.at.x)).toBeLessThanOrEqual(GANG_HALF_LENGTH);
      }
      for (const a of members)
        for (const b of members)
          if (a !== b)
            expect(
              Math.hypot(a.at.x - b.at.x, a.at.y - b.at.y),
            ).toBeGreaterThan(1);
    }
  });

  it('stays on the goods shed ramp', () => {
    const edge = GOODS_SHED.trackGap + GOODS_SHED.trackRamp;
    for (const m of gangMembers('brakeman', true)) {
      expect(m.at.y).toBeGreaterThan(GOODS_SHED.trackGap);
      expect(m.at.y).toBeLessThan(edge - 0.4);
    }
  });

  it('dresses the four men differently', () => {
    const torsos = gangParts('brakeman', 'crates', false).filter((p) =>
      p.id.endsWith(':torso'),
    );
    const colors = torsos.map((p) => p.shapes.map((sh) => sh.color).join());
    expect(torsos).toHaveLength(4);
    expect(new Set(colors).size).toBeGreaterThan(2);
  });

  it('grows the stack with the unloaded share and keeps it beside the wagon', () => {
    const count = (fill: number) =>
      gangParts('brakeman', 'crates', false, fill)
        .filter((p) => p.id === 'gang:crates')
        .flatMap((p) => p.shapes).length;
    expect(count(1 / 6)).toBeLessThan(count(1));
    for (const goods of ['crates', 'logs'] as const)
      for (const p of gangParts('brakeman', goods, false))
        for (const sh of p.shapes)
          if (sh.kind === 'box')
            expect(Math.abs(p.position.x + sh.from.x)).toBeLessThanOrEqual(
              GANG_HALF_LENGTH,
            );
  });

  it('keeps the coal gang in one line before the bunker without a heap', () => {
    const members = gangMembers('fireman', false, true);
    expect(members.every((m) => m.at.y < 2.5)).toBe(true);
    const ids = gangParts('fireman', 'coal', false).map((p) => p.id);
    expect(ids.some((id) => id.startsWith('gang:cargo'))).toBe(false);
  });
});
