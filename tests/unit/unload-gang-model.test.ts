import { describe, expect, it } from 'vitest';
import { gangMembers, gangParts } from '../../src/rendering/unload-gang-model';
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
    expect(ids).toContain('goods');
  });

  it('keeps every figure off the track, clear of the door and apart', () => {
    for (const ramp of [false, true]) {
      const members = gangMembers('brakeman', ramp);
      for (const m of members) {
        expect(m.at.y).toBeGreaterThan(2);
        expect(Math.abs(m.at.x)).toBeGreaterThan(1.5);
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
});
