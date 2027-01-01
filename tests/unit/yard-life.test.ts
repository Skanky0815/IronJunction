import { expect, it } from 'vitest';
import { levels } from '../../src/test-levels/levels/handelsplaetze';
import { workplaces, workStatus } from '../../src/rendering/work-life';

for (const level of levels()) {
  it(level.id + ' folgt ausschließlich der laufenden Verladung', () => {
    const s = level.build();
    const place = workplaces(s.network).find(
      (p) => p.key === level.id.split('-')[1],
    )!;
    expect(workStatus(s, place)).toBe(
      level.id.endsWith('-ruhe') ? 'closed' : 'active',
    );
    for (const order of s.orders) order.held = true;
    expect(workStatus(s, place)).toBe('closed');
    s.orders = [];
    expect(workStatus(s, place)).toBe('closed');
  });
}
