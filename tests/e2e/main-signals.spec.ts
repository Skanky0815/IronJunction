import { signalPose } from '../../src/rendering/signal-placement';
import { signalYawLabel } from '../../src/rendering/semaphore-model';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { ready, saveCurrent, loadSaved, mapXY, syncView } from './helpers';
import { createWorld } from '../../src/simulation/world';
import { signalHeadPoint } from '../../src/rendering/signal-placement';
const yawOf = (id: string) => {
  const network = createWorld().network;
  return signalYawLabel(
    signalPose(
      network,
      network.signals.find((s) => s.id === id)!,
    ).yaw,
  );
};

test('approved main signals share the lab with both directions and the delayed two-arm timeline', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=main-signals');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-lab-ready', 'true');
  await expect(html).toHaveAttribute(
    'data-main-signal-objects',
    /semaphore:1:yaw-23:halt/,
  );
  await expect(html).toHaveAttribute(
    'data-main-signal-objects',
    /semaphore:2:yaw23:diverging/,
  );
  await page
    .getByLabel('Platziertes Objekt auswählen', { exact: true })
    .selectOption('B01');
  await expect(page.locator('#time')).toHaveAttribute('max', '1.5');
  await page.locator('#preview-state').selectOption('diverging');
  await page.getByRole('button', { name: 'Abspielen', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Abspielen', exact: true }),
  ).toBeVisible();
});
test('one- and two-arm main signals are drawn, clickable at their projected head and stable after loading', async ({
  page,
}) => {
  test.slow();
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
    'data-main-signals',
    new RegExp(`A:semaphore:2:${yawOf('A')}:halt:settled`),
  );
  await expect(map).toHaveAttribute(
    'data-main-signals',
    new RegExp(`N:semaphore:1:${yawOf('N')}:halt:settled`),
  );
  for (const id of ['A', 'N', 'Bkw1', 'Bkw2']) {
    await syncView(page);
    const signal = network.signals.find((s) => s.id === id)!,
      p = signalHeadPoint(network, signal);
    await focus(page, p);

    await page.mouse.click(...(await mapXY(page, p.x, p.y)));
    await expect(
      page.getByRole('heading', {
        name: (id.startsWith('Bk') ? 'Blocksignal ' : 'Formhauptsignal ') + id,
        exact: true,
      }),
    ).toBeVisible();
    await expect(page.getByTestId('main-signal-art')).toHaveAttribute(
      'data-arms',
      id === 'A' ? '2' : '1',
    );
  }
  await saveCurrent(page);
  await page.reload();
  await loadSaved(page);
  await expect(map).toHaveAttribute(
    'data-main-signals',
    new RegExp(`A:semaphore:2:${yawOf('A')}:halt:settled`),
  );
  expect(errors).toEqual([]);
});
test('the handbook uses the shared main signal geometry for all three aspects', async ({
  page,
}) => {
  await page.goto('/?kulisse=aus');
  await page.getByRole('button', { name: 'Handbuch', exact: true }).click();
  const book = page.getByRole('dialog', { name: 'Handbuch', exact: true });
  await book.getByRole('tab', { name: 'Stellwerk', exact: true }).click();
  await book.getByText('Signalbilder', { exact: true }).click();
  await expect(book.getByTestId('main-signal-art')).toHaveCount(3);
  await expect(
    book.locator('[data-testid=main-signal-art][data-aspect=diverging]'),
  ).toHaveAttribute('data-arms', '2');
  await book
    .locator('.hb-figures')
    .filter({ has: page.getByTestId('main-signal-art') })
    .waitFor();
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
