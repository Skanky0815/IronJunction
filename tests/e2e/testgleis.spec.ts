import { expect, test } from '@playwright/test';
import { openTestLevel } from './helpers';

test('the test track opens its own interlocking and throws the turnout by lever', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, 'testgleis');
  await expect(page.getByLabel('Betriebsstelle Testgleis')).toContainText(
    'Weiche · Signale · Stellwerk',
  );
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: /Testgleis West$/ }),
  ).toBeVisible();
  const lever = page.getByRole('button', {
    name: 'Hebel W1 umlegen',
    exact: true,
  });
  await expect(lever).toHaveAttribute('aria-pressed', 'false');
  await lever.click();
  await expect(lever).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});
