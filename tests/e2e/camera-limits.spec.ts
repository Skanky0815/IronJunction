import { cameraBounds } from '../../src/rendering/camera-bounds';
import { visibleWorld } from '../../src/rendering/camera-transform';
import { createWorld } from '../../src/simulation/world';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { openTestLevel, point, ready, steadyCamera } from './helpers';
import { level } from '../../src/test-levels/levels/e2e-g81-gerade';
import { vehiclePartPoses } from '../../src/simulation/vehicle-part-poses';
import { interlockingFocusPoint } from '../../src/rendering/interlocking-building-placement';
import {
  level as testgleis,
  testgleisState,
} from '../../src/test-levels/levels/e2e-testgleis';

async function attribute(page: Page, name: string) {
  return Number(await page.getByTestId('world-map').getAttribute(name));
}

async function tiltToLimit(page: Page) {
  for (let i = 0; i < 20; i++) {
    await steadyCamera(page);
    const before = await attribute(page, 'data-camera-tilt');
    const target = Math.max(Math.PI / 15, before - Math.PI / 36);
    await page.keyboard.press('PageDown');
    await expect
      .poll(() => attribute(page, 'data-camera-tilt'))
      .toBeCloseTo(target, 8);
  }
  await steadyCamera(page);
  return attribute(page, 'data-camera-elevation');
}

async function zoomToLimit(page: Page) {
  for (let i = 0; i < 30; i++) await page.keyboard.press('i');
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
  expect(await tiltToLimit(page)).toBe(12);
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

test('the flattest tilt still opens the interlocking at its building', async ({
  page,
}) => {
  await openTestLevel(page, testgleis.id);
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  expect(await tiltToLimit(page)).toBe(12);
  const network = testgleisState().network;
  const box = network.interlockings[0];
  const p = interlockingFocusPoint(network, box);
  await point(page, p.x, p.y);
  await expect(
    page.getByRole('heading', { name: /Testgleis West$/ }),
  ).toBeVisible();
});

test('Falkenried stops drag and keyboard pan at both exits and releases inward', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus&kulisse=aus');
  await ready(page);
  const map = page.getByTestId('world-map');
  const box = (await map.boundingBox())!;
  const bounds = cameraBounds(createWorld().network);
  const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.keyboard.press(',');
  await expect(map).toHaveAttribute('data-camera-rotation', '0');
  await steadyCamera(page);
  await page.keyboard.press('o');
  const scale = await attribute(page, 'data-camera-scale');
  const edges = async () =>
    visibleWorld(
      {
        scale,
        tx: await attribute(page, 'data-camera-x'),
        ty: await attribute(page, 'data-camera-y'),
      },
      { clientWidth: box.width, clientHeight: box.height },
    );
  for (const direction of [-1, 1]) {
    await page.mouse.move(middle.x, middle.y);
    await page.mouse.down();
    await page.mouse.move(middle.x - direction * box.width * 16, middle.y);
    await page.mouse.up();
    const west = direction < 0;
    const edge = async () =>
      west ? (await edges()).left : (await edges()).right;
    const limit = west ? bounds.minX : bounds.maxX;
    await expect.poll(edge).toBeCloseTo(limit, 3);
    await page.keyboard.press(west ? 'ArrowLeft' : 'ArrowRight');
    await page.keyboard.press('o');
    await steadyCamera(page);
    expect(await attribute(page, 'data-camera-scale')).toBe(scale);
    expect(await edge()).toBeCloseTo(limit, 3);
    await page.keyboard.press(west ? 'ArrowRight' : 'ArrowLeft');
    await expect
      .poll(async () => (limit - (await edge())) * direction)
      .toBeGreaterThan(0);
  }
});

test('the north and south edges stop the viewport while zoomed in', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus&kulisse=aus');
  await ready(page);
  const map = page.getByTestId('world-map');
  await page.keyboard.press(',');
  await expect(map).toHaveAttribute('data-camera-rotation', '0');
  await steadyCamera(page);
  for (let i = 0; i < 5; i++) await page.keyboard.press('i');
  const box = (await map.boundingBox())!;
  const bounds = cameraBounds(createWorld().network);
  for (const north of [true, false]) {
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + (north ? 1 : -1) * box.height * 10);
    await page.mouse.up();
    await page.keyboard.press(north ? 'ArrowUp' : 'ArrowDown');
    await steadyCamera(page);
    const visible = visibleWorld(
      {
        scale: await attribute(page, 'data-camera-scale'),
        squash: await attribute(page, 'data-camera-squash'),
        tx: await attribute(page, 'data-camera-x'),
        ty: await attribute(page, 'data-camera-y'),
      },
      { clientWidth: box.width, clientHeight: box.height },
    );
    expect(north ? visible.top : visible.bottom).toBeCloseTo(
      north ? bounds.minY : bounds.maxY,
      3,
    );
  }
});
