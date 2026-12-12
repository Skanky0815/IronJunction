import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import {
  clickAtPointer,
  loadSaved,
  saveCurrent,
  openOptions,
  closeOptions,
  openSwitchW01,
  openTestLevel,
  point,
  ready,
  selectVehicle,
  T3,
  pauseGame,
} from './helpers';
import { vehiclePoses } from '../../src/simulation/track';
import { createWorld } from '../../src/simulation/world';
import { testgleisState } from '../../src/test-levels/levels/e2e-testgleis';

const WAGON = vehiclePoses(testgleisState()).find((p) => p.id === 'wagen-02')!;
const BOARDS = String(
  createWorld().network.stopMarkers.filter((m) => m.board).length,
);
const SP2O_CLEAR = /Sp2o:ground-signal:mast:[^:,]+:clear:settled/;
const SP2O_HALT = /Sp2o:ground-signal:mast:[^:,]+:halt:settled/;

test('smoke: canvas, camera, inspector, rolling stock, turnout geometry and speed controls', async ({
  page,
}) => {
  test.slow();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?fahrplan=aus&kulisse=aus');
  await ready(page);
  await expect(page.locator('.inspector')).toHaveCount(0);
  await selectVehicle(page, T3, { follow: false });
  await expect(
    page.getByRole('heading', { name: 'Tenderlok T 3' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Tenderlok T 3', exact: true }),
  ).toBeVisible();
  await expect(page.locator('.vehicle-title .type-pill')).toHaveCount(0);
  await expect(page.locator('.specs')).toContainText('Kohlevorrat');
  for (const label of ['Kohlevorrat', 'Wasservorrat']) {
    const gauge = page.getByRole('meter', { name: label, exact: true });
    await expect(gauge).toBeVisible();
    const maximum = Number(await gauge.getAttribute('max'));
    await expect(gauge).toHaveAttribute('value', String(maximum / 2));
    await expect(gauge).toHaveAttribute('aria-valuetext', /50 %/);
  }

  await expect(page.getByTestId('world-map').locator('canvas')).toBeVisible();
  const map = page.getByTestId('world-map'),
    scale = await map.getAttribute('data-camera-scale');
  const box = (await map.boundingBox())!;
  const beforePan = await map.getAttribute('data-camera-x');
  await page.mouse.move(box.x + 200, box.y + 400);
  await page.mouse.down();
  await page.mouse.move(box.x + 260, box.y + 430, { steps: 6 });
  await page.mouse.up();
  expect(await map.getAttribute('data-camera-x')).not.toBe(beforePan);
  await page.getByRole('button', { name: 'Ansicht zurücksetzen' }).click();
  await page.getByRole('button', { name: 'Vergrößern', exact: true }).click();
  expect(await map.getAttribute('data-camera-scale')).not.toBe(scale);
  await page.getByRole('button', { name: 'Ansicht zurücksetzen' }).click();
  const pauseHint = page.getByRole('status', { name: 'Spiel pausiert' });
  await expect(pauseHint).toBeVisible();
  await page.getByRole('button', { name: 'Simulation fortsetzen' }).click();
  await expect(pauseHint).toBeHidden();
  await expect(page.getByText('Fahrten aktiv', { exact: false })).toHaveCount(
    0,
  );
  await page.getByRole('button', { name: 'Simulation pausieren' }).click();
  await expect(pauseHint).toBeVisible();
  await page.getByRole('button', { name: '4×', exact: true }).click();
  await expect(
    page.getByRole('button', { name: '4×', exact: true }),
  ).toHaveClass('active');
  await openSwitchW01(page);
  await expect(
    page.getByRole('heading', { name: 'Weiche Fw · 1' }),
  ).toBeVisible();
  await expect(
    page.getByText('WEICHENGEOMETRIE', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('Herzstück ab Spitze', { exact: true }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Weiche umstellen', exact: true })
    .click();
  await expect(page.locator('.switch-diagram')).toContainText(
    'Westliche Gleisharfe',
  );
  await page
    .locator('.switch-list')
    .getByRole('button')
    .filter({ hasText: 'Fw · 4' })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Weiche Fw · 4' }),
  ).toBeVisible();
  await point(page, 560, 350);
  await expect(page.locator('.inspector')).toHaveCount(0);
  await openSwitchW01(page);
  await page
    .getByRole('button', { name: 'Weiche im Detail', exact: true })
    .click();
  await expect(map).toHaveAttribute('data-camera-scale', '6');
  await expect(
    page.getByRole('button', { name: 'Kreuzungen anzeigen' }),
  ).toHaveCount(0);
  expect(errors).toEqual([]);
});

async function clearSp2o(page: Page) {
  await page.keyboard.press('b');
  await page
    .getByRole('button', { name: 'Fo Falkenried Ost', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Hebel Fo · 13 umlegen', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Hebel Fo · 13 umlegen', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await page
    .getByRole('button', { name: 'Fahrstraße ab Hs 2 sperren', exact: true })
    .click();
  await expect(page.getByTestId('prepared-route')).toContainText(
    'Hs 2Anschl. Sägewerk',
  );
  await page
    .getByRole('button', { name: 'Signalhebel Fo · Hs 2 umlegen', exact: true })
    .click();
}

test('saving, reloading and loading restores speed, pause, the set route and its confirmed signal image', async ({
  page,
}) => {
  test.slow();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?fahrplan=aus&kulisse=aus');
  await ready(page);
  const map = page.getByTestId('world-map');
  await expect(
    page.getByRole('button', { name: 'Simulation fortsetzen', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: '4×', exact: true }).click();
  await clearSp2o(page);
  await expect(map).toHaveAttribute('data-ground-signals', SP2O_CLEAR);
  await saveCurrent(page);
  await page.reload();
  await ready(page);
  await expect(map).toHaveAttribute('data-ground-signals', SP2O_HALT);
  await expect(
    page.getByRole('button', { name: '1×', exact: true }),
  ).toHaveClass('active');
  await loadSaved(page);
  await expect(map).toHaveAttribute('data-ground-signals', SP2O_CLEAR);
  await expect(map).toHaveAttribute(
    'data-main-signals',
    /A:semaphore:2:[^:,]+:halt:settled/,
  );
  await expect(map).toHaveAttribute('data-vehicle-model-count', '7');
  await expect(map).toHaveAttribute('data-stop-board-count', BOARDS);
  await expect(
    page.getByRole('button', { name: '4×', exact: true }),
  ).toHaveClass('active');
  await expect(
    page.getByRole('button', { name: 'Simulation fortsetzen', exact: true }),
  ).toBeVisible();
  await page.keyboard.press('b');
  await page
    .getByRole('button', { name: 'Fo Falkenried Ost', exact: true })
    .click();
  await expect(page.getByTestId('prepared-route')).toContainText(
    'Hs 2Anschl. Sägewerk',
  );
  expect(errors).toEqual([]);
});

test('route locks form two or three rows before the line block apparatus', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus&kulisse=aus');
  await ready(page);
  await page.keyboard.press('b');
  for (const [name, rows] of [
    ['Fw Falkenried West', 2],
    ['Fo Falkenried Ost', 3],
  ] as const) {
    await page.getByRole('button', { name, exact: true }).click();
    const apparatus = (await page
      .locator('.line-block-apparatus')
      .boundingBox())!;
    const fields = await page
      .locator('.route-pair-switch')
      .evaluateAll((elements) =>
        elements.map((el) => {
          const r = el.getBoundingClientRect();
          const p = el.querySelector('.route-pair-plate')!;
          const plate = p.getBoundingClientRect();
          const handle = el
            .querySelector('.route-position-controls')!
            .getBoundingClientRect();
          return {
            y: r.y,
            right: r.right,
            fits:
              plate.top >= r.top &&
              plate.bottom <= r.bottom &&
              plate.right <= r.right &&
              handle.top >= r.top &&
              handle.bottom <= r.bottom &&
              p.scrollWidth <= p.clientWidth,
          };
        }),
      );
    expect(new Set(fields.map((f) => Math.round(f.y))).size).toBe(rows);
    expect(fields.every((f) => f.right < apparatus.x && f.fits)).toBe(true);
  }
  await page
    .getByRole('button', { name: 'Bk Blockstelle Lindenau', exact: true })
    .click();
  await expect(page.locator('.block-route-stack')).toBeHidden();
});

test('selection frame option hides vehicle and interlocking frames while keeping selection and camera', async ({
  page,
}) => {
  await openTestLevel(page, 'e2e-testgleis');
  const map = page.getByTestId('world-map');
  await selectVehicle(page, T3, { follow: false });
  await expect(map).toHaveAttribute('data-selection-frame-count', '1');
  await pauseGame(page);
  const camera = await map.getAttribute('data-camera-scale');
  const toggle = async () => {
    await openOptions(page, 'Karte & Hilfen');
    await page
      .getByRole('switch', { name: 'Auswahlrahmen anzeigen', exact: true })
      .click();
    await closeOptions(page);
  };
  await toggle();
  await expect(map).toHaveAttribute('data-selection-frame-count', '0');
  await expect(
    page.getByRole('heading', { name: 'Tenderlok T 3', exact: true }),
  ).toBeVisible();
  await page.keyboard.press('b');
  await expect(map).toHaveAttribute('data-selection-frame-count', '0');
  await expect(
    page.getByRole('heading', { name: /Testgleis West$/ }),
  ).toBeVisible();
  await toggle();
  await expect(map).toHaveAttribute('data-selection-frame-count', '1');
  await toggle();
  await page
    .getByRole('button', { name: 'Stellwerkleiste schließen', exact: true })
    .click();
  await clickAtPointer(page, WAGON.x, WAGON.y);
  await expect(
    page.getByRole('heading', { name: /^Om/, exact: false }),
  ).toBeVisible();
  await expect(map).toHaveAttribute('data-selection-frame-count', '0');
  await toggle();
  await expect(map).toHaveAttribute('data-selection-frame-count', '1');
  await expect(map).toHaveAttribute('data-camera-scale', camera!);
});
