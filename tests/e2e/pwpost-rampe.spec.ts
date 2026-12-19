import { expect, test } from '@playwright/test';
import { openTestLevel, resumeGame } from './helpers';

test('PwPost opens only its ramp-side doors while unloading, in both orientations', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await openTestLevel(page, 'e2e-pwpost-rampe');
  const map = page.getByTestId('world-map');
  await resumeGame(page);
  await expect(map).toHaveAttribute(
    'data-open-cargo-doors',
    /^rampe-pwpost-1:-?1 rampe-pwpost-2:-?1$/,
  );
  const [first, second] = (
    (await map.getAttribute('data-open-cargo-doors')) ?? ''
  )
    .split(' ')
    .map((entry) => Number(entry.split(':')[1]));
  expect(first).toBe(-second);
  expect(errors).toEqual([]);
});

test('opens the two postal cars on opposite local sides at the same ramp', async ({
  page,
}) => {
  await openTestLevel(page, 'e2e-post-rampe');
  await resumeGame(page);
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-open-cargo-doors',
    'rampe-post-1:1 rampe-post4u-2:-1',
  );
});
