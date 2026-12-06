import { expect, test } from '@playwright/test';
import { openTestLevel, point } from './helpers';
import { level, testgleisState } from '../../src/test-levels/levels/testgleis';

test('switch lantern catalogue supports both hands and the quarter-turn preview', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=switch-lanterns');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-lab-ready', 'true');
  await expect(html).toHaveAttribute(
    'data-switch-lantern-objects',
    /switch-lantern:left:straight/,
  );
  await expect(html).toHaveAttribute(
    'data-switch-lantern-objects',
    /switch-lantern:right:branch/,
  );
  await page.locator('#placed-assets').selectOption('L01');
  await page.locator('#preview-state').selectOption('branch');
  await page.locator('#play').click();
  await expect(
    page.getByRole('button', { name: 'Abspielen', exact: true }),
  ).toBeVisible();
  expect(
    Number(await page.locator('#time').inputValue()),
  ).toBeGreaterThanOrEqual(1.28);
  await page
    .getByRole('button', { name: 'Grundstellung', exact: true })
    .click();
  await expect(page.locator('#preview-state')).toHaveValue('straight');
});

test('map lanterns follow real switch commands in both positions', async ({
  page,
}) => {
  await openTestLevel(page, level.id);
  const map = page.getByTestId('world-map');
  const node = testgleisState().network.nodes.weiche.point;
  await point(page, node.x, node.y);
  await expect(
    page.getByRole('heading', { name: 'Weiche W1', exact: true }),
  ).toBeVisible();
  await expect(map).toHaveAttribute(
    'data-switch-lanterns',
    /W1:straight:settled/,
  );
  await page
    .getByRole('button', { name: 'Weiche umstellen', exact: true })
    .click();
  await expect(map).toHaveAttribute(
    'data-switch-lanterns',
    /W1:branch:settled/,
  );
  await expect(
    page
      .getByRole('img', {
        name: 'Weichenlaterne: Signal 13 · Abzweig',
        exact: true,
      })
      .locator('polygon'),
  ).not.toHaveCount(0);
  await page
    .getByRole('button', { name: 'Weiche umstellen', exact: true })
    .click();
  await expect(map).toHaveAttribute(
    'data-switch-lanterns',
    /W1:straight:settled/,
  );
});
