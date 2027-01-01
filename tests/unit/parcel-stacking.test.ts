import { expect, it } from 'vitest';
import { shedCart } from '../../src/rendering/parcel-stacking';
import { workplaces, workStatus } from '../../src/rendering/work-life';
import { levels } from '../../src/test-levels/levels/gueterrampe';

it('stapelt die Kisten nach jeder Fahrt paarweise und ohne doppelte Ladung', () => {
  const parcels = (t: number) =>
    shedCart
      .moving(t)
      .filter((p) => p.id.startsWith('stack:crate:'))
      .sort((a, b) => a.id.localeCompare(b.id));
  for (let i = 0; i < 4; i++) {
    const t = i * 24;
    const delivered = parcels(t + 21);
    expect(delivered).toHaveLength(i + 1);
    expect(parcels(t + 12)).toHaveLength(i);
    expect(delivered[i].position.z + 0.028).toBeCloseTo(i < 2 ? 0 : 0.75);
    if (i >= 2) {
      expect(delivered[i].position.x).toBeCloseTo(delivered[i - 2].position.x);
      expect(delivered[i].position.y).toBeCloseTo(delivered[i - 2].position.y);
    }
  }
});

it('schickt die Sackkarre in Rosenburg nur zur laufenden Stückgutverladung', () => {
  for (const level of levels()) {
    const state = level.build();
    const yard = workplaces(state.network).find(
      (p) => p.key === 'gueterrampe',
    )!;
    expect(workStatus(state, yard)).toBe(
      level.id.endsWith('-ruhe') ? 'closed' : 'active',
    );
    state.orders = [];
    expect(workStatus(state, yard)).toBe('closed');
  }
});
