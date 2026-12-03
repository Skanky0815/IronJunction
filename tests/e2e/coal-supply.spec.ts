import { expect, test } from '@playwright/test';
import { loadScenario, selectVehicle, T3 } from './helpers';
import { point, steadyCamera } from './helpers';
import type { Page } from '@playwright/test';
import { createWorld } from '../../src/simulation/world';
import { switchLanternPlacement } from '../../src/rendering/switch-lantern-placement';
import { handSwitchHandles } from '../../src/rendering/hand-switch-hit';

test('the Bw hand switch is operated directly at the track', async ({
  page,
}) => {
  await loadScenario(page, 't3AtCoaling');
  await page
    .getByRole('button', { name: 'Ansicht zurücksetzen', exact: true })
    .click();
  const map = page.getByTestId('world-map');
  const box = (await map.boundingBox())!;
  const scale = Number(await map.getAttribute('data-camera-scale'));
  const tx = Number(await map.getAttribute('data-camera-x'));
  const ty = Number(await map.getAttribute('data-camera-y'));
  await page.mouse.click(box.x + tx - 320 * scale, box.y + ty + 470 * scale);
  await expect(
    page.getByRole('heading', { name: 'Weiche W10', exact: true }),
  ).toBeVisible();
  await expect(page.locator('.type-pill')).toContainText('HANDWEICHE');
  await page
    .getByRole('button', { name: 'Weiche umstellen', exact: true })
    .click();
  await expect(page.locator('.switch-diagram')).toContainText(
    'Kohle-Nachfüllgleis',
  );
  const n = createWorld().network;
  const sw = n.switches.find((s) => s.id === 'W10')!;
  const p = switchLanternPlacement(n, { ...sw, active: sw.branches[1] });
  const weight = handSwitchHandles(
    p.side,
    (p.side * Math.PI) / 2,
    p.yaw,
    p.handSide,
  ).weight;
  const target = { x: p.ground.x + weight.x, y: p.ground.y + weight.y };
  await page
    .getByRole('button', { name: 'Weiche im Detail', exact: true })
    .click();
  await zoomHandLever(page, target);
  await point(page, target.x, target.y);
  await expect(map).toHaveAttribute(
    'data-switch-lanterns',
    /W10:straight:settled/,
  );
  await expect(page.locator('.switch-diagram')).toContainText(
    'Lokschuppen und Bekohlung',
  );
});

async function zoomHandLever(page: Page, target: { x: number; y: number }) {
  const map = page.getByTestId('world-map');
  await steadyCamera(page);
  for (let i = 0; i < 3; i++) {
    const box = (await map.boundingBox())!;
    const scale = Number(await map.getAttribute('data-camera-scale'));
    if (scale >= 16) return;
    const tx = Number(await map.getAttribute('data-camera-x'));
    const ty = Number(await map.getAttribute('data-camera-y'));
    await page.mouse.move(
      box.x + tx + target.x * scale,
      box.y + ty + target.y * scale,
    );
    await page.mouse.wheel(0, -900);
    await expect
      .poll(async () => Number(await map.getAttribute('data-camera-scale')))
      .toBeGreaterThan(scale);
  }
}

test('a coal wagon unloads into the visible bunker through the normal cargo command', async ({
  page,
}) => {
  await loadScenario(page, 'coalWagonAtBunker');
  await selectVehicle(page, 'Om 41201 Om · Offener Verbandswagen');
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-coal-stock', '8');
  await page
    .locator('.vehicle-details')
    .getByRole('button', { name: 'Ladearbeiten starten', exact: true })
    .click();
  await expect(page.locator('.cargo-details')).toContainText('Ladearbeiten');
  await expect(page.locator('.cargo-details')).toContainText('Bw · Bekohlung');
  await expect
    .poll(async () => Number(await map.getAttribute('data-coal-stock')))
    .toBeGreaterThan(8);
});

test('unloading finishes with a lower wagon load and the real increased bunker stock', async ({
  page,
}) => {
  await loadScenario(page, 'coalWagonNearlyUnloaded');
  await expect
    .poll(async () =>
      Number(
        await page.getByTestId('world-map').getAttribute('data-coal-stock'),
      ),
    )
    .toBeCloseTo(18, 3);
  await page.getByRole('button', { name: 'Betriebe', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Betriebsübersicht' });
  await dialog
    .getByRole('tab', { name: 'Bw · Bekohlung', exact: true })
    .click();
  await expect(dialog.locator('.store-gauge')).toContainText('18 t / 20 t');
});

test('coaling uses the precise drive command and consumes the visible bunker stock', async ({
  page,
}) => {
  await loadScenario(page, 't3AtCoaling');
  await selectVehicle(page, T3);
  await page
    .getByText('Lokdienst · Reparatur und Versorgung', { exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Lokstation zeigen', exact: true })
    .click();
  const map = page.getByTestId('world-map'),
    box = (await map.boundingBox())!;
  const scale = Number(await map.getAttribute('data-camera-scale'));
  const tx = Number(await map.getAttribute('data-camera-x')),
    ty = Number(await map.getAttribute('data-camera-y'));
  await page.mouse.click(box.x + tx - 460 * scale, box.y + ty + 474.2 * scale);
  await expect(page.locator('.order-status')).toContainText('Bekohlung');
  await page.getByRole('button', { name: '8×', exact: true }).click();
  await expect(page.locator('.order-status')).toContainText(
    'Lokdienst abgeschlossen',
  );
  await expect
    .poll(async () =>
      Number(
        await page.getByTestId('world-map').getAttribute('data-coal-stock'),
      ),
    )
    .toBeCloseTo(7.8, 3);
});
