import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { openTestLevel, point, steadyCamera } from './helpers';
import { level } from '../../src/test-levels/levels/g81-gerade';
import { vehiclePartPoses } from '../../src/simulation/vehicle-part-poses';
import {
  level as testgleis,
  testgleisState,
} from '../../src/test-levels/levels/testgleis';

async function attribute(page: Page, name: string) {
  return Number(await page.getByTestId('world-map').getAttribute(name));
}

async function tiltToLimit(page: Page) {
  for (let i = 0; i < 20; i++) {
    await steadyCamera(page);
    const before = await attribute(page, 'data-camera-tilt');
    const target = Math.max(Math.PI / 9, before - Math.PI / 36);
    await page.keyboard.press('PageDown');
    await expect
      .poll(() => attribute(page, 'data-camera-tilt'))
      .toBeCloseTo(target, 8);
  }
  await steadyCamera(page);
  return attribute(page, 'data-camera-elevation');
}

async function zoomToLimit(page: Page) {
  for (let i = 0; i < 30; i++) await page.keyboard.press('+');
  await expect
    .poll(() => attribute(page, 'data-camera-scale'))
    .toBeGreaterThan(32);
}

test('the flattest tilt and the closest zoom keep vehicles selectable from both sides', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, level.id);
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  expect(await tiltToLimit(page)).toBe(20);
  await zoomToLimit(page);
  const portrait = page.getByRole('img', {
    name: 'Seitenansicht: Preußische G 8.1 mit Tender',
    exact: true,
  });
  const tender = vehiclePartPoses(level.build(), 'g8-01').find(
    (p) => p.partId === 'tender',
  )!;
  for (const turn of [0, 2]) {
    for (let i = 0; i < turn; i++)
      await page
        .getByRole('button', {
          name: 'Ansicht nach rechts drehen',
          exact: true,
        })
        .click();
    await page.keyboard.press('Escape');
    await point(page, tender.x, tender.y - 0.7);
    await expect(portrait).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('the flattest tilt still opens switches at their real node', async ({
  page,
}) => {
  await openTestLevel(page, testgleis.id);
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  expect(await tiltToLimit(page)).toBe(20);
  const node = testgleisState().network.nodes.weiche.point;
  await point(page, node.x, node.y);
  await expect(
    page.getByRole('heading', { name: 'Weiche W1', exact: true }),
  ).toBeVisible();
});
