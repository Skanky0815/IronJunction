import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { mapXY, openTestLevel, point, steadyCamera, syncView } from './helpers';
import { testgleisState } from '../../src/test-levels/levels/testgleis';
import { switchLanternPlacement } from '../../src/rendering/switch-lantern-placement';
import { handSwitchHandles } from '../../src/rendering/hand-switch-hit';

test('the test track opens its own interlocking and throws the turnout by lever', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, 'testgleis');
  await expect(page.getByLabel('Betriebsstelle Testgleis')).toContainText(
    'Weiche · Signale · Stellwerk',
  );
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: /Testgleis West$/ }),
  ).toBeVisible();
  const lever = page.getByRole('button', {
    name: 'Hebel W1 umlegen',
    exact: true,
  });
  await expect(lever).toHaveAttribute('aria-pressed', 'false');
  await lever.click();
  await expect(lever).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('the hand switch is operated directly at the track', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openTestLevel(page, 'testgleis');
  const map = page.getByTestId('world-map');
  const network = testgleisState().network;
  const node = network.nodes.hand.point;
  await point(page, node.x, node.y);
  await expect(
    page.getByRole('heading', { name: 'Weiche W2', exact: true }),
  ).toBeVisible();
  await expect(page.locator('.type-pill')).toContainText('HANDWEICHE');
  await page
    .getByRole('button', { name: 'Weiche umstellen', exact: true })
    .click();
  await expect(page.locator('.switch-diagram')).toContainText(
    'Testgleis · Gleis 3',
  );
  const sw = network.switches.find((s) => s.id === 'W2')!;
  const p = switchLanternPlacement(network, { ...sw, active: 'gleis3' });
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
  await steadyCamera(page);
  await syncView(page);
  const canvas = map.locator('canvas');
  await expect
    .poll(async () => {
      await page.mouse.move(...(await mapXY(page, target.x, target.y)));
      return canvas.evaluate((el) => getComputedStyle(el).cursor);
    })
    .toBe('pointer');
  await page.mouse.down();
  await page.mouse.up();
  await expect(map).toHaveAttribute(
    'data-switch-lanterns',
    /W2:straight:settled/,
  );
  await expect(page.locator('.switch-diagram')).toContainText(
    'Testgleis · Gleis 1 Ost',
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
