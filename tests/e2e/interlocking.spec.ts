import { interlockingFocusPoint } from '../../src/rendering/interlocking-building-placement';
import { createWorld } from '../../src/simulation/world';
import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import {
  dispatch,
  openTestLevel,
  ready,
  selectVehicle,
  T3,
  mapXY,
  syncView,
} from './helpers';
import { level } from '../../src/test-levels/levels/e2e-testgleis';

function cameraOf(page: Page) {
  return page
    .getByTestId('world-map')
    .evaluate((el) =>
      [el.dataset.cameraScale, el.dataset.cameraX, el.dataset.cameraY].map(
        (value) => Math.round(Number(value) * 1e6) / 1e6,
      ),
    );
}

test('opening the interlocking keeps the camera, tabs and the focus button jump to the box, lever hover identifies the field equipment', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus&kulisse=aus');
  const map = page.getByTestId('world-map');
  await ready(page);
  await page.getByRole('button', { name: 'Vergrößern', exact: true }).click();
  const camera = await cameraOf(page);
  const height = () => map.evaluate((el) => el.clientHeight);
  const fullHeight = await height();
  await page.keyboard.press('b');
  await expect.poll(height).toBeLessThan(fullHeight);
  await expect.poll(() => cameraOf(page)).toEqual(camera);
  await page
    .getByRole('button', { name: 'Hebel Fw · 1 umlegen', exact: true })
    .hover();
  await expect(map).toHaveAttribute('data-hovered-lever', 'switch:W01');
  expect(await cameraOf(page)).toEqual(camera);
  await page
    .getByRole('button', { name: 'Signalhebel Fw · Hs W umlegen', exact: true })
    .hover();
  await expect(map).toHaveAttribute('data-hovered-lever', 'signal:SpW');
  await page
    .getByRole('button', { name: 'Fo Falkenried Ost', exact: true })
    .click();
  await expect(map).toHaveAttribute('data-hovered-lever', '');
  await expect.poll(() => cameraOf(page)).not.toEqual(camera);
  const network = createWorld().network;
  const fo = network.interlockings.find((b) => b.id === 'Fo')!;
  const box = (await map.boundingBox())!;
  await syncView(page);
  const target = interlockingFocusPoint(network, fo);
  const [fx, fy] = await mapXY(page, target.x, target.y);
  const [w, h] = await map.evaluate((el) => [el.clientWidth, el.clientHeight]);
  expect(Math.abs(fx - box.x - w / 2)).toBeLessThan(2);
  expect(Math.abs(fy - box.y - h / 2)).toBeLessThan(2);
  const atFo = await cameraOf(page);
  await page.getByRole('button', { name: 'Vergrößern', exact: true }).click();
  await page
    .getByRole('button', { name: 'Zu Stellwerk Fo springen', exact: true })
    .click();
  await expect.poll(() => cameraOf(page)).toEqual(atFo);
  await page
    .getByRole('button', { name: 'Signalhebel N umlegen', exact: true })
    .hover();
  await expect(map).toHaveAttribute('data-hovered-lever', 'signal:N');
  await page
    .getByRole('button', { name: 'Stellwerkleiste schließen', exact: true })
    .click();
  await expect(map).toHaveAttribute('data-hovered-lever', '');
  await expect.poll(height).toBe(fullHeight);
  await expect.poll(() => cameraOf(page)).toEqual(atFo);
});

test('interlocking levers and route switches keep their full height while a train runs (#17)', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus&kulisse=aus');
  await page
    .getByRole('button', { name: 'Simulation fortsetzen', exact: true })
    .click();
  await ready(page);
  const heights = () =>
    page.evaluate(() => {
      const of = (selector: string) =>
        [...document.querySelectorAll(selector)].map((e) =>
          Math.round(e.getBoundingClientRect().height),
        );
      return {
        strip: of('.interlocking-strip'),
        header: of('.interlocking-dock-header'),
        levers: of('.interlocking-strip .mechanical-lever'),
        routes: of('.interlocking-strip .route-switch'),
      };
    });
  await page.keyboard.press('b');
  await expect(
    page.locator('.interlocking-strip .route-switch').first(),
  ).toBeVisible();
  const rest = await heights();
  expect(rest.levers.length).toBeGreaterThan(0);
  expect(rest.routes.length).toBeGreaterThan(0);
  await selectVehicle(page, T3, { follow: false });
  await page
    .locator('.vehicle-details')
    .getByRole('button', { name: 'Fahrziel setzen', exact: true })
    .click();
  await dispatch(page, 680, 342);
  await expect
    .poll(async () =>
      Number.parseFloat(await page.getByTestId('speed').innerText()),
    )
    .toBeGreaterThan(0);
  await page.keyboard.press('b');
  const status = page.getByRole('button', {
    name: 'Fahrstraße F-c1 auflösen',
    exact: true,
  });
  await expect(status).toBeVisible();
  for (let i = 0; i < 3; i++) {
    expect(await heights()).toEqual(rest);
    await page.waitForTimeout(400);
  }
  await page
    .getByRole('button', { name: 'Simulation pausieren', exact: true })
    .click();
  expect(await heights()).toEqual(rest);
  await expect(status).toBeVisible();
});

test('the map canvas follows the layout when the interlocking dock opens and closes', async ({
  page,
}) => {
  await openTestLevel(page, level.id);
  const sizes = () =>
    page.evaluate(() =>
      ['.map-area', '.world-view canvas'].map((selector) => {
        const r = document.querySelector(selector)!.getBoundingClientRect();
        return `${Math.round(r.width)}x${Math.round(r.height)}`;
      }),
    );
  const same = async () => {
    const [area, canvas] = await sizes();
    return area === canvas;
  };
  await expect.poll(same).toBe(true);
  await page.keyboard.press('b');
  await expect.poll(same).toBe(true);
  await page
    .getByRole('button', { name: 'Stellwerkleiste schließen', exact: true })
    .click();
  await expect.poll(same).toBe(true);
});

test('moving a lever leaves the drum and stand fixed and starts without an initial swing', async ({
  page,
}) => {
  await openTestLevel(page, level.id);
  await page.keyboard.press('b');
  const lever = page.getByRole('button', {
    name: 'Hebel Tw · 1 umlegen',
    exact: true,
  });
  const art = lever.locator('.mechanical-lever-art');
  const drum = lever.locator('[data-lever-part="drum"]');
  const stand = lever.locator('[data-lever-part="stand"]');
  await expect(art).toHaveAttribute('data-moving', 'false');
  const fixed = {
    drum: await drum.boundingBox(),
    stand: await stand.boundingBox(),
  };
  await lever.click();
  await expect(lever).toHaveAttribute('aria-pressed', 'true');
  await expect(art).toHaveAttribute('data-reversed', 'true');
  for (let i = 0; i < 3; i++) {
    expect(await drum.boundingBox()).toEqual(fixed.drum);
    expect(await stand.boundingBox()).toEqual(fixed.stand);
    await page.waitForTimeout(220);
  }
  await expect(art).toHaveAttribute('data-moving', 'false');
});
