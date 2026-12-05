import { signalPose } from '../../src/rendering/signal-placement';
import { signalYawLabel } from '../../src/rendering/semaphore-model';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { ready, saveCurrent, loadSaved, mapXY, syncView } from './helpers';
import { createWorld } from '../../src/simulation/world';
import {
  signalHeadPoint,
  signalDisplayYaw,
} from '../../src/rendering/signal-placement';

const yawOf = (id: string) => {
  const network = createWorld().network;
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
    /distant:yaw-23:halt/,
  );
  await expect(html).toHaveAttribute(
    'data-distant-signal-objects',
    /distant:yaw23:proceed/,
  );
  await page.locator('#placed-assets').selectOption('V02');
  await page.locator('#preview-state').selectOption('proceed');
  await page.locator('#play').click();
  await expect(
    page.getByRole('button', { name: 'Abspielen', exact: true }),
  ).toBeVisible();
  await expect(html).toHaveAttribute(
    'data-distant-signal-objects',
    /distant:yaw23:proceed/,
  );
});

test('map and inspector use the approved signals with shared picking anchors and survive loading', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?fahrplan=aus&kulisse=aus');
  await ready(page);
  await expect(
    page.getByRole('button', { name: 'Simulation fortsetzen', exact: true }),
  ).toBeVisible();
  const map = page.getByTestId('world-map'),
    network = createWorld().network;
  await expect(map).toHaveAttribute(
    'data-distant-signals',
    new RegExp(`Vn:distant:${yawOf('Vn')}:halt:settled`),
  );
  for (const id of ['Vn', 'Vbkw2']) {
    const signal = network.signals.find((s) => s.id === id)!;
    await syncView(page);
    const p = signalHeadPoint(network, signal);
    await focus(page, p);

    await page.mouse.click(...(await mapXY(page, p.x, p.y)));
    await expect(
      page.getByRole('heading', { name: 'Formvorsignal ' + id, exact: true }),
    ).toBeVisible();
    await expect(page.getByTestId('distant-signal-art')).toHaveAttribute(
      'data-yaw',
      signalDisplayYaw(signalPose(network, signal).travel).toFixed(3),
    );
  }
  await saveCurrent(page);
  await page.reload();
  await loadSaved(page);
  await expect(map).toHaveAttribute(
    'data-distant-signals',
    new RegExp(`Vn:distant:${yawOf('Vn')}:halt:settled`),
  );
  expect(errors).toEqual([]);
});

test('handbook replaces both distant signal figures with the shared geometry', async ({
  page,
}) => {
  await page.goto('/?kulisse=aus');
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
