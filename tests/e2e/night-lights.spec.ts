import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { project } from '../../src/rendering/modular/assembly';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { locoLampLights } from '../../src/rendering/world-view-loco-lamps';
import { level } from '../../src/test-levels/levels/e2e-t3-g10';
import { mapXY, ready, reveal, steadyCamera, syncView } from './helpers';

type Stats = { passes: number; lights?: number; fieldDrawn?: boolean };
type Spot = { x: number; y: number; z: number };

const map = (page: Page) => page.getByTestId('world-map');
const state = level.build();
const [rear, front] = locoLampLights(state, renderVehiclePoses(state));

async function open(page: Page, query: string) {
  await page.goto(`/spiel.html?kulisse=aus&testebene=${level.id}&${query}`);
  await ready(page);
  await page.locator('body').click({ position: { x: 5, y: 5 } });
}

async function stats(page: Page) {
  const raw = await map(page).getAttribute('data-three-stats');
  return raw ? (JSON.parse(raw) as Stats) : null;
}

const frames = async (page: Page) =>
  Number(await map(page).getAttribute('data-rendered-frames'));

async function look(page: Page, degrees: number) {
  await expect(async () => {
    expect(await map(page).getAttribute('data-camera-turning')).not.toBe(
      'true',
    );
    const rotation = await map(page).getAttribute('data-camera-rotation');
    if (rotation !== `${degrees}`) await page.keyboard.press('.');
    expect(rotation).toBe(`${degrees}`);
  }).toPass({ intervals: [400], timeout: 30000 });
  await steadyCamera(page);
  await expect(map(page)).toHaveAttribute(
    'data-camera-rotation',
    String(degrees),
  );
}

async function flatAndClose(page: Page, spot: Spot) {
  await expect(async () => {
    const elevation = await map(page).getAttribute('data-camera-elevation');
    if (elevation !== '12') await page.keyboard.press('PageDown');
    expect(elevation).toBe('12');
  }).toPass({ intervals: [400], timeout: 30000 });
  for (let i = 0; i < 30; i++) await page.keyboard.press('i');
  await steadyCamera(page);
  await reveal(page, spot.x, spot.y);
  await steadyCamera(page);
}

async function brightness(page: Page, spot: Spot) {
  await syncView(page);
  const flat = project(spot),
    [x, y] = await mapXY(page, flat.x, flat.y),
    clip = { x: Math.round(x) - 3, y: Math.round(y) - 3, width: 7, height: 7 },
    shot = await page.screenshot({ clip });
  return page.evaluate(
    async (url) => {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0);
      const data = context.getImageData(0, 0, image.width, image.height).data;
      let red = 0;
      for (let i = 0; i < data.length; i += 4) red += data[i];
      return red / (data.length / 4);
    },
    `data:image/png;base64,${shot.toString('base64')}`,
  );
}

for (const [shadows, engine] of [
  ['an', 'three'],
  ['aus&renderer=direct', 'direct'],
])
  test(`a wagon in front hides a locomotive lamp at night (${engine})`, async ({
    page,
  }) => {
    test.slow();
    await open(page, `uhrzeit=22&schatten=${shadows}`);
    await expect(map(page)).toHaveAttribute('data-engine', engine);
    await look(page, 90);
    await flatAndClose(page, front);
    const shining = await brightness(page, front);
    expect(shining).toBeGreaterThan(150);
    await look(page, -90);
    await reveal(page, rear.x, rear.y);
    await steadyCamera(page);
    const hidden = await brightness(page, rear);
    expect(hidden).toBeLessThan(90);
    expect(shining - hidden).toBeGreaterThan(80);
  });

test('lamps light the models through the light field and the map rests afterwards', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await open(page, 'uhrzeit=22&schatten=aus');
  await expect(map(page)).toHaveAttribute('data-local-lights', 'field');
  await expect.poll(async () => (await stats(page))?.lights ?? 0).toBe(2);
  await page.waitForTimeout(1200);
  const rested = await frames(page);
  await page.waitForTimeout(2500);
  expect((await frames(page)) - rested).toBeLessThanOrEqual(3);
  await page.keyboard.press('.');
  await steadyCamera(page);
  expect((await stats(page))!.lights).toBe(2);
  expect(errors).toEqual([]);
});

test('by day the light field stays off', async ({ page }) => {
  await open(page, 'uhrzeit=12&schatten=an');
  await expect(map(page)).toHaveAttribute('data-engine', 'three');
  await expect.poll(async () => (await stats(page))?.passes ?? 0).not.toBe(0);
  expect((await stats(page))!.fieldDrawn).toBe(false);
});
