import { expect, it } from 'vitest';
import { levels } from '../../src/test-levels/levels/ortsleben';
import { carriageTrips } from '../../src/rendering/carriage-routes';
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
it.each(['fuhrwerk', 'fuhrwerk-hafen', 'fuhrwerk-markt'])(
  'fährt ohne Sprünge durch die Straßen bei %s',
  (name) => {
    const s = levels()
      .find((l) => l.id === 'leben-' + name)!
      .build();
    const { route } = carriageTrips(s.network)[name.endsWith('markt') ? 1 : 0];
    const poses = Array.from({ length: 1600 }, (_, i) => route(36000 + i));
    expect(poses.some((p) => Math.abs(p.y - poses[0].y) > 40)).toBe(true);
    expect(
      Math.max(
        ...poses
          .slice(1)
          .map((p, i) => Math.hypot(p.x - poses[i].x, p.y - poses[i].y)),
      ),
    ).toBeLessThan(1.46);
  },
);
