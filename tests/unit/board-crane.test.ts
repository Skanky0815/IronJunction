import { expect, it } from 'vitest';
import { cargoReviewCases } from '../../src/test-levels/cargo-review-cases';
import { boardCraneReview } from '../../src/test-levels/cargo-review-state';
import { tick } from '../../src/simulation/engine';
import { inZone } from '../../src/simulation/cargo';
import { underQuarry } from '../../src/simulation/quarry-site';
import { validateQuarry } from '../../src/persistence/save-quarry';

it('advances timber wagons while a separate van unloads at the end of the sawmill siding', () => {
  const cases = cargoReviewCases();
  const s = boardCraneReview(
    cases.find((c) => c.key === 'smlpr-schnittholz-saw-westhafen')!,
    cases.find((c) => c.wagon.key === 'g' && c.commodity === 'Stückgut')!,
  );
  const [first, second, goods] = s.orders;
  const parked = s.consists.find((c) =>
    c.vehicleIds.includes(goods.vehicleId),
  )!;
  const head = parked.head;
  expect(goods.phase).toBe('working');
  expect(inZone(s, goods)).toBe(true);
  expect(inZone(s, { ...goods, commodity: 'Schnittholz' })).toBe(false);
  expect(first.phase).toBe('working');
  expect(underQuarry(s, first.vehicleId, 'saw')).toBe(true);
  validateQuarry(s);
  for (let i = 0; i < 1500 && second.phase !== 'working'; i++) tick(s);
  expect(first.phase).toBe('ready');
  expect(second.phase).toBe('working');
  expect(underQuarry(s, second.vehicleId, 'saw')).toBe(true);
  expect(parked.head).toBe(head);
  expect(goods.phase).toBe('working');
  validateQuarry(s);
});
