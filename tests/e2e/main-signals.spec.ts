import { signalPose } from '../../src/rendering/signal-placement';
import { signalYawLabel } from '../../src/rendering/semaphore-model';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { mapXY, openSignal, openTestLevel, syncView } from './helpers';
import { signalHeadPoint } from '../../src/rendering/signal-placement';
import {
  level,
  testgleisState,
} from '../../src/test-levels/levels/e2e-testgleis';
const yawOf = (id: string) => {
  const network = testgleisState().network;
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
    /semaphore:1:yaw-23:halt:Bk1/,
  );
  await expect(html).toHaveAttribute(
    'data-main-signal-objects',
    /semaphore:2:yaw23:diverging:N/,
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
test('one- and two-arm main signals are drawn, not selectable on the map, open from the interlocking and settle at halt', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, level.id);
  const map = page.getByTestId('world-map'),
    network = testgleisState().network;
  await expect(map).toHaveAttribute(
    'data-main-signals',
    new RegExp(`A:semaphore:2:${yawOf('A')}:halt:settled`),
  );
  await expect(map).toHaveAttribute(
    'data-main-signals',
    new RegExp(`N1:semaphore:1:${yawOf('N1')}:halt:settled`),
  );
  for (const id of ['A', 'N1']) {
    await syncView(page);
    const signal = network.signals.find((s) => s.id === id)!,
      p = signalHeadPoint(network, signal);
    await focus(page, p);

    await page.mouse.click(...(await mapXY(page, p.x, p.y)));
    await expect(page.locator('.inspector')).toHaveCount(0);
    await openSignal(page, id);
    await expect(
      page.getByRole('heading', {
        name: 'Formhauptsignal ' + id,
        exact: true,
      }),
    ).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('main-signal-art')).toHaveAttribute(
      'data-arms',
      id === 'A' ? '2' : '1',
    );
  }
  expect(errors).toEqual([]);
});
test('the handbook uses the shared main signal geometry for all three aspects', async ({
  page,
}) => {
  await page.goto('/spiel.html?testebene=e2e-testgleis');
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
