import { expect, test } from '@playwright/test';
import {
  loadScenario,
  openTestLevel,
  selectVehicle,
  T3,
  mapXY,
} from './helpers';
import { point, steadyCamera } from './helpers';
import type { Page } from '@playwright/test';
import { createWorld } from '../../src/simulation/world';
import { level as coaling } from '../../src/test-levels/levels/bw-bekohlung';
import { coalCraneSites } from '../../src/simulation/coal-sites';
import { switchLanternPlacement } from '../../src/rendering/switch-lantern-placement';
import { handSwitchHandles } from '../../src/rendering/hand-switch-hit';

test('the Bw hand switch is operated directly at the track', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await loadScenario(page, 't3AtCoaling');
  await page
    .getByRole('button', { name: 'Ansicht zurücksetzen', exact: true })
    .click();
  const map = page.getByTestId('world-map');
  const node = createWorld().network.nodes.depotRight.point;
  await page.mouse.click(...(await mapXY(page, node.x, node.y)));
  await expect(
    page.getByRole('heading', { name: 'Weiche W14', exact: true }),
  ).toBeVisible();
  await expect(page.locator('.type-pill')).toContainText('HANDWEICHE');
  await page
    .getByRole('button', { name: 'Weiche umstellen', exact: true })
    .click();
  await expect(page.locator('.switch-diagram')).toContainText(
    'Kohle-Nachfüllgleis',
  );
  const n = createWorld().network;
  const sw = n.switches.find((s) => s.id === 'W14')!;
  const p = switchLanternPlacement(n, { ...sw, active: 'coal' });
  const weight = handSwitchHandles(
    p.side,
    p.branch ? (p.side * Math.PI) / 2 : 0,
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
    /W14:straight:settled/,
  );
  await expect(page.locator('.switch-diagram')).toContainText(
    'Lokschuppen Gleis 1 und Bekohlung',
  );
});

async function zoomHandLever(page: Page, target: { x: number; y: number }) {
  const map = page.getByTestId('world-map');
  await steadyCamera(page);
  for (let i = 0; i < 3; i++) {
    const scale = Number(await map.getAttribute('data-camera-scale'));
    if (scale >= 16) return;
    await page.mouse.move(...(await mapXY(page, target.x, target.y)));
    await page.mouse.wheel(0, -900);
    await expect
      .poll(async () => Number(await map.getAttribute('data-camera-scale')))
      .toBeGreaterThan(scale);
  }
}

test('coaling uses the precise drive command and consumes the visible bunker stock', async ({
  page,
}) => {
  await openTestLevel(page, coaling.id);
  await selectVehicle(page, T3);
  await page
    .getByText('Lokdienst · Reparatur und Versorgung', { exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Lokstation zeigen', exact: true })
    .click();
  const crane = coalCraneSites(coaling.build().network)[0].ground;
  await page.mouse.click(...(await mapXY(page, crane.x, crane.y)));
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
