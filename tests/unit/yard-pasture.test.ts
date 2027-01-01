import { expect, it } from 'vitest';
import { grazingPose } from '../../src/rendering/pasture-life';
import { levels } from '../../src/test-levels/levels/ladehof';
import { levels as operations } from '../../src/test-levels/levels/betriebsleben';
import { workplaces, workStatus } from '../../src/rendering/work-life';
it('schließt den Weidezyklus ohne Sprung und hält beim Grasen an', () => {
  expect(grazingPose(24)).toEqual(grazingPose(0));
  expect(grazingPose(12).walk).toBe(2.5);
  for (let i = 0; i < 288; i++) {
    const p = grazingPose(i / 12);
    if (p.walk > 0 && p.walk < 2.5) expect(p.grazing).toBe(0);
  }
});
it.each(levels())(
  'entlädt in $id die passende Ware mit einer echten Kolonne',
  ({ build, title }) => {
    const s = build();
    expect(s.orders[0]).toMatchObject({
      site: 'g4',
      operation: 'unload',
      phase: 'working',
      commodity: title.kind,
    });
    expect(s.orders[0].remaining).toBeLessThan(s.orders[0].duration);
  },
);
it('bewegt die Kartoffelkarre unabhängig vom Stückgut', () => {
  const s = operations()
    .find((l) => l.id === 'betrieb-hofkarre')!
    .build();
  const places = workplaces(s.network);
  const cart = places.find((p) => p.key === 'hofkarre')!;
  const yard = places.find((p) => p.key === 'ladehof')!;
  expect(workStatus(s, cart)).toBe('active');
  s.economy.industries.find((i) => i.id === 'g4')!.recipes[cart.recipe].status =
    'full';
  expect(workStatus(s, cart)).toBe('full');
  expect(workStatus(s, yard)).toBe('active');
});
