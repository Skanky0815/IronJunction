import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { ready, saveCurrent, loadSaved } from './helpers';
import { createWorld } from '../../src/simulation/world';
import { signalHeadPoint } from '../../src/rendering/signal-placement';
test('approved main signals share the lab with both directions and the delayed two-arm timeline', async ({
  page,
}, info) => {
  await page.goto('/asset-lab.html?setup=main-signals');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-lab-ready', 'true');
  await expect(html).toHaveAttribute(
    'data-main-signal-objects',
    /semaphore:1:normal:halt/,
  );
  await expect(html).toHaveAttribute(
    'data-main-signal-objects',
    /semaphore:2:mirrored:diverging/,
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
  await page.screenshot({ path: info.outputPath('hauptsignale-lab.png') });
});
test('one- and two-arm main signals are drawn, clickable at their projected head and stable after loading', async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?fahrplan=aus');
  await ready(page);
  await page
    .getByRole('button', { name: 'Simulation pausieren', exact: true })
    .click();
  const map = page.getByTestId('world-map'),
    network = createWorld().network;
  await expect(map).toHaveAttribute(
    'data-main-signals',
    /A:semaphore:2:mirrored:halt:settled/,
  );
  await expect(map).toHaveAttribute(
    'data-main-signals',
    /N:semaphore:1:normal:halt:settled/,
  );
  for (const id of ['A', 'N']) {
    const signal = network.signals.find((s) => s.id === id)!,
      p = signalHeadPoint(network, signal);
    await focus(page, p);
    const box = (await map.boundingBox())!,
      scale = Number(await map.getAttribute('data-camera-scale'));
    const tx = Number(await map.getAttribute('data-camera-x')),
      ty = Number(await map.getAttribute('data-camera-y'));
    await page.mouse.click(box.x + tx + p.x * scale, box.y + ty + p.y * scale);
    await expect(
      page.getByRole('heading', { name: 'Formhauptsignal ' + id, exact: true }),
    ).toBeVisible();
    await expect(page.getByTestId('main-signal-art')).toHaveAttribute(
      'data-arms',
      id === 'A' ? '2' : '1',
    );
    await map.screenshot({
      path: info.outputPath('hauptsignal-' + id + '.png'),
    });
  }
  await saveCurrent(page);
  await page.reload();
  await loadSaved(page);
  await expect(map).toHaveAttribute(
    'data-main-signals',
    /A:semaphore:2:mirrored:halt:settled/,
  );
  expect(errors).toEqual([]);
});
test('the handbook uses the shared main signal geometry for all three aspects', async ({
  page,
}, info) => {
  await page.goto('/');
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
    .screenshot({ path: info.outputPath('hauptsignale-handbuch.png') });
});
async function focus(page: Page, p: { x: number; y: number }) {
  await page
    .getByRole('button', { name: 'Ansicht zurücksetzen', exact: true })
    .click();
  const map = page.getByTestId('world-map'),
    box = (await map.boundingBox())!;
  for (let i = 0; i < 10; i++) {
    const scale = Number(await map.getAttribute('data-camera-scale'));
    const tx = Number(await map.getAttribute('data-camera-x')),
      ty = Number(await map.getAttribute('data-camera-y'));
    await page.mouse.move(box.x + tx + p.x * scale, box.y + ty + p.y * scale);
    await page.mouse.wheel(0, -800);
    await expect
      .poll(async () => Number(await map.getAttribute('data-camera-scale')))
      .toBeGreaterThanOrEqual(Math.min(32, scale * 1.5));
  }
}
