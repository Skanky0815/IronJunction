import { expect, it } from 'vitest';
import { levels } from '../../src/test-levels/levels/ortsleben';
import { cartLocation } from '../../src/rendering/town-carriage';
import { depotJob, attendant } from '../../src/rendering/depot-life';

it.each(['wasser', 'kohle', 'sand', 'schlacke'])(
  'bindet den Bediener an die aktive Behandlung bei %s',
  (key) => {
    const s = levels()
      .find((l) => l.id === 'leben-bw-' + key)!
      .build();
    const c = s.consists[0];
    const job = depotJob(s, c)!;
    expect(job.kind).toBe(c.service!.kind);
    const parts = attendant(job, 4, 10);
    expect(parts.filter((p) => p.id.endsWith(':torso'))).toHaveLength(1);
    for (const p of parts)
      expect(
        Math.hypot(p.position.x - job.origin.x, p.position.y - job.origin.y),
      ).toBeLessThan(4);
    c.service = undefined;
    expect(depotJob(s, c)).toBeUndefined();
  },
);
it('lässt die Reinigung beim vorhandenen Heizer', () => {
  const s = levels()
    .find((l) => l.id === 'leben-bw-rauchkammer')!
    .build();
  expect(s.consists[0].service?.kind).toBe('smokebox');
  expect(depotJob(s, s.consists[0])).toBeUndefined();
});
it('hält das Fuhrwerk auf dem Straßenring und schließt die Runde ohne Sprung', () => {
  expect(cartLocation(300)).toEqual(cartLocation(0));
  for (let i = 0; i < 1200; i++) {
    const { x, y } = cartLocation(i / 4);
    const next = cartLocation((i + 1) / 4);
    expect(Math.hypot(next.x - x, next.y - y)).toBeLessThan(0.4);
    expect(
      Math.min(
        Math.abs(x - 490.6),
        Math.abs(x - 647.4),
        Math.abs(y - 103.2),
        Math.abs(y - 170),
      ),
    ).toBeLessThan(3.5);
  }
});
