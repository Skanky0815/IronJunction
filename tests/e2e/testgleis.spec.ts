import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import {
  clickAtPointer,
  mapXY,
  reveal,
  openTestLevel,
  steadyCamera,
  syncView,
} from './helpers';
import { level as maintenance } from '../../src/test-levels/levels/e2e-bw-wartung';
import { testgleisState } from '../../src/test-levels/levels/e2e-testgleis';
import { switchLanternPlacement } from '../../src/rendering/switch-lantern-placement';
import { handSwitchHandles } from '../../src/rendering/hand-switch-hit';

test('the test track opens its own interlocking and throws the turnout by lever', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openTestLevel(page, 'e2e-testgleis');
  await expect(page.getByLabel('Betriebsstelle Testgleis')).toContainText(
    'Weiche · Signale · Stellwerk',
  );
  await page.keyboard.press('b');
  await expect(
    page.getByRole('heading', { name: /Testgleis West$/ }),
  ).toBeVisible();
  const lever = page.getByRole('button', {
    name: 'Hebel Tw · 1 umlegen',
    exact: true,
  });
  await expect(lever).toHaveAttribute('aria-pressed', 'false');
  await lever.click();
  await expect(lever).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('the hand switch is thrown at the track without opening an inspector', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openTestLevel(page, 'e2e-testgleis');
  const map = page.getByTestId('world-map');
  const network = testgleisState().network;
  const sw = network.switches.find((s) => s.id === 'W2')!;
  const lantern = async () =>
    /W2:(\w+):settled/.exec(
      (await map.getAttribute('data-switch-lanterns')) ?? '',
    )?.[1];
  const before = await lantern();
  await throwHandSwitch(page, switchLanternPlacement(network, sw));
  await expect.poll(lantern).not.toBe(before);
  await expect(page.locator('.inspector')).toHaveCount(0);
  await expect(
    page.getByRole('heading', { name: 'Weiche W2', exact: true }),
  ).toHaveCount(0);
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

test('W21 changes from the straight maintenance track to the coal siding by hand', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openTestLevel(page, maintenance.id);
  const map = page.getByTestId('world-map');
  const { network } = maintenance.build();
  const sw = network.switches.find((s) => s.id === 'W21')!;
  await expect(map).toHaveAttribute(
    'data-switch-lanterns',
    /W21:straight:settled/,
  );
  await throwHandSwitch(page, switchLanternPlacement(network, sw));
  await expect(map).toHaveAttribute(
    'data-switch-lanterns',
    /W21:branch:settled/,
  );
});

async function throwHandSwitch(
  page: Page,
  p: ReturnType<typeof switchLanternPlacement>,
) {
  await reveal(page, p.ground.x, p.ground.y);
  await zoomHandLever(page, p.ground);
  await steadyCamera(page);
  await syncView(page);
  const weight = handSwitchHandles(
    p.side,
    p.branch ? (p.side * Math.PI) / 2 : 0,
    p.yaw,
    p.handSide,
  ).weight;
  await clickAtPointer(page, p.ground.x + weight.x, p.ground.y + weight.y);
}
