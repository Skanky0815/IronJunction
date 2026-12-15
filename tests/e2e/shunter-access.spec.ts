import { test, expect } from '@playwright/test';
import { openTestLevel } from './helpers';

test('zeigt Fritz auf den Führerhausleitern aller Rangierloks', async ({
  page,
}) => {
  await openTestLevel(page, 'e2e-rangierer-schlepptender');
  const map = page.getByTestId('world-map');
  for (let i = 1; i <= 6; i++)
    await expect(map).toHaveAttribute(
      'data-shunters',
      new RegExp('c' + i + ':rangierlok-' + i + ':1(,|$)'),
    );
});
