import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { closeOptions, openOptions, ready } from './helpers';

type Stats = {
  frames: number;
  passes: number;
  drawCalls: number;
  meshes: number;
  shadows: boolean;
};
type Difference = { mean: number; darker: number; brighter: number };

const map = (page: Page) => page.getByTestId('world-map');

async function stats(page: Page) {
  const raw = await map(page).getAttribute('data-three-stats');
  return raw ? (JSON.parse(raw) as Stats) : null;
}

async function open(page: Page, query: string) {
  await page.goto(`/spiel.html?kulisse=aus&${query}`);
  await ready(page);
}

async function drawn(page: Page) {
  await expect
    .poll(async () => (await stats(page))?.passes ?? 0)
    .toBeGreaterThan(0);
  return (await stats(page))!;
}

async function picture(page: Page, query: string) {
  await open(page, query);
  await expect(map(page)).toHaveAttribute(
    'data-rendered-frames',
    /^([2-9]|\d\d+)$/,
  );
  const shot = await map(page).locator('canvas').screenshot();
  return `data:image/png;base64,${shot.toString('base64')}`;
}

function compare(page: Page, three: string, pixi: string) {
  return page.evaluate(
    async ([a, b]) => {
      const pixels = async (url: string) => {
        const image = new Image();
        image.src = url;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        const context = canvas.getContext('2d')!;
        context.drawImage(image, 0, 0);
        return context.getImageData(0, 0, image.width, image.height).data;
      };
      const [p, q] = [await pixels(a), await pixels(b)];
      const out = { mean: 0, darker: 0, brighter: 0 };
      for (let i = 0; i < p.length; i += 4) {
        const d = (p[i] + p[i + 1] + p[i + 2] - q[i] - q[i + 1] - q[i + 2]) / 3;
        out.mean += Math.abs(d);
        if (d < -8) out.darker++;
        if (d > 8) out.brighter++;
      }
      const count = p.length / 4;
      return {
        mean: out.mean / count,
        darker: out.darker / count,
        brighter: out.brighter / count,
      } satisfies Difference;
    },
    [three, pixi],
  );
}

test('draws the map models with Three.js and sun shadows by default', async ({
  page,
}) => {
  await open(page, 'uhrzeit=12&schatten=an');
  await expect(map(page)).toHaveAttribute('data-engine', 'three');
  const first = await drawn(page);
  expect(first.shadows).toBe(true);
  expect(first.meshes).toBeGreaterThan(50);
  expect(first.drawCalls).toBeGreaterThan(first.passes);
});

test('matches the Pixi models at night', async ({ page }) => {
  const night = await compare(
    page,
    await picture(page, 'uhrzeit=2&schatten=an'),
    await picture(page, 'uhrzeit=2&schatten=aus'),
  );
  expect(night.mean).toBeLessThan(0.3);
  expect(night.darker + night.brighter).toBeLessThan(0.002);
});

test('only darkens the map by day', async ({ page }) => {
  const day = await compare(
    page,
    await picture(page, 'uhrzeit=10&schatten=an'),
    await picture(page, 'uhrzeit=10&schatten=aus'),
  );
  expect(day.darker).toBeGreaterThan(0.005);
  expect(day.brighter).toBeLessThan(0.002);
});

for (const [mode, engine] of [
  ['an', 'three'],
  ['aus', 'pixi'],
])
  test(`moves running gear by pose matrices with ${engine}`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await open(page, `testebene=triebwerke&uhrzeit=12&schatten=${mode}`);
    await expect(map(page)).toHaveAttribute('data-engine', engine);
    await page.keyboard.press('Space');
    const poses = async () =>
      JSON.parse((await map(page).getAttribute('data-pose-stats')) ?? '{}') as {
        rebuilds?: number;
        poses?: number;
      };
    await expect
      .poll(async () => (await poses()).poses ?? 0)
      .toBeGreaterThan(40);
    expect((await poses()).rebuilds).toBeLessThanOrEqual(12);
    expect(errors).toEqual([]);
  });

test('casts no shadows after sunset', async ({ page }) => {
  await open(page, 'uhrzeit=2&schatten=an');
  await expect(map(page)).toHaveAttribute('data-engine', 'three');
  expect((await drawn(page)).shadows).toBe(false);
});

test('the shadow switch rebuilds the map and is remembered', async ({
  page,
}) => {
  await open(page, 'uhrzeit=12');
  await expect(map(page)).toHaveAttribute('data-engine', 'pixi');
  const dialog = await openOptions(page, 'Ansicht');
  const toggle = dialog.getByRole('switch', { name: 'Schatten anzeigen' });
  await expect(toggle).toHaveAttribute('aria-checked', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-checked', 'true');
  await expect(map(page)).toHaveAttribute('data-engine', 'three');
  expect((await drawn(page)).shadows).toBe(true);
  await closeOptions(page);
  await page.reload();
  await ready(page);
  await expect(map(page)).toHaveAttribute('data-engine', 'three');
  const again = await openOptions(page, 'Ansicht');
  await again.getByRole('switch', { name: 'Schatten anzeigen' }).click();
  await expect(map(page)).toHaveAttribute('data-engine', 'pixi');
});

test('comes back with Three.js after a lost WebGL context', async ({
  page,
}) => {
  await open(page, 'uhrzeit=12&schatten=an');
  await drawn(page);
  const canvas = map(page).locator('canvas');
  await canvas.evaluate((element: HTMLCanvasElement) => {
    const lose = element
      .getContext('webgl2')!
      .getExtension('WEBGL_lose_context')!;
    lose.loseContext();
    setTimeout(() => lose.restoreContext(), 200);
  });
  await expect(map(page)).toHaveAttribute('data-rendered-frames', /^[1-3]$/, {
    timeout: 60000,
  });
  await ready(page);
  await expect(map(page)).toHaveAttribute('data-engine', 'three');
  expect((await drawn(page)).shadows).toBe(true);
});
