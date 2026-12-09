import { expect, test } from '@playwright/test';
import { openTestLevel } from './helpers';

test('PwPost opens only its ramp-side doors while unloading, in both orientations', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await openTestLevel(page, 'e2e-pwpost-rampe');
  const map = page.getByTestId('world-map');
  await page
    .getByRole('button', { name: 'Simulation fortsetzen', exact: true })
    .click();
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
