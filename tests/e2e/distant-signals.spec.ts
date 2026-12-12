import { signalPose } from '../../src/rendering/signal-placement';
import { signalYawLabel } from '../../src/rendering/semaphore-model';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { mapXY, openTestLevel, syncView } from './helpers';
import {
  level,
  testgleisState,
} from '../../src/test-levels/levels/e2e-testgleis';
import { signalHeadPoint } from '../../src/rendering/signal-placement';

const yawOf = (id: string) => {
  const network = testgleisState().network;
  return signalYawLabel(
    signalPose(
      network,
      network.signals.find((s) => s.id === id)!,
    ).yaw,
  );
};

test('approved distant signals share the lab and finish the folding animation', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=distant-signals');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-lab-ready', 'true');
  await expect(html).toHaveAttribute(
    'data-distant-signal-objects',
    /distant:yaw-23:halt:Vors N/,
  );
  await expect(html).toHaveAttribute(
    'data-distant-signal-objects',
    /distant:yaw23:proceed:Vors N/,
  );
  await page.locator('#placed-assets').selectOption('V02');
  await page.locator('#preview-state').selectOption('proceed');
  await page.locator('#play').click();
  await expect(
    page.getByRole('button', { name: 'Abspielen', exact: true }),
  ).toBeVisible();
  await expect(html).toHaveAttribute(
    'data-distant-signal-objects',
    /distant:yaw23:proceed:Vors N/,
  );
});

test('the map draws the approved distant signal and does not select it', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, level.id);
  const map = page.getByTestId('world-map'),
    network = testgleisState().network;
  await expect(map).toHaveAttribute(
    'data-distant-signals',
    new RegExp(`Va:distant:${yawOf('Va')}:halt:settled`),
  );
  for (const id of ['Va']) {
    const signal = network.signals.find((s) => s.id === id)!;
    await syncView(page);
    const p = signalHeadPoint(network, signal);
    await focus(page, p);

    await page.mouse.click(...(await mapXY(page, p.x, p.y)));
    await expect(page.locator('.inspector')).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test('handbook replaces both distant signal figures with the shared geometry', async ({
  page,
}) => {
  await page.goto('/spiel.html?testebene=e2e-testgleis');
  await page.getByRole('button', { name: 'Handbuch', exact: true }).click();
  const book = page.getByRole('dialog', { name: 'Handbuch', exact: true });
  await book.getByRole('tab', { name: 'Stellwerk', exact: true }).click();
  await book.getByText('Signalbilder', { exact: true }).click();
  const figures = book.getByTestId('distant-signal-figures');
  await expect(figures.getByTestId('distant-signal-art')).toHaveCount(2);
  await expect(figures.locator('[data-aspect=halt]')).toBeVisible();
  await expect(figures.locator('[data-aspect=proceed]')).toBeVisible();
  expect(await figures.locator('ellipse').count()).toBe(0);
});

async function focus(page: Page, p: { x: number; y: number }) {
  await page
    .getByRole('button', { name: 'Ansicht zurücksetzen', exact: true })
    .click();
  const map = page.getByTestId('world-map');
  for (let i = 0; i < 10; i++) {
    const scale = Number(await map.getAttribute('data-camera-scale'));
    if (scale >= 32) return;

    await page.mouse.move(...(await mapXY(page, p.x, p.y)));
    await page.mouse.wheel(0, -800);
    await expect
      .poll(async () => Number(await map.getAttribute('data-camera-scale')))
      .toBeGreaterThanOrEqual(Math.min(32, scale * 1.5));
  }
}
