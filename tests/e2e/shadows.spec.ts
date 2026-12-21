import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { closeOptions, openOptions, ready } from './helpers';
import { createWorld } from '../../src/simulation/world';
import { cameraBounds } from '../../src/rendering/camera-bounds';
import { vegetationExclusions } from '../../src/rendering/vegetation-exclusions';
import {
  vegetationArea,
  planVegetation,
} from '../../src/rendering/vegetation-layout';
import { castsOwnShadow } from '../../src/rendering/vegetation-shadows';
import { scenePlan } from '../../src/rendering/scene-mode';
import { BAKE_ELEVATIONS } from '../../src/rendering/vegetation-orientation';

type Stats = {
  frames: number;
  passes: number;
  triangles: number;
  drawCalls: number;
  meshes: number;
  shadows: boolean;
  shadowMapAllocated: boolean;
  shadowReused: boolean;
  culled: number;
  groups: number;
  instances: number;
  geometries: number;
  treeGroups: number;
  treeCards: number;
  canopies: number;
};
type Difference = { mean: number; darker: number; brighter: number };

const map = (page: Page) => page.getByTestId('world-map');

async function stats(page: Page) {
  const raw = await map(page).getAttribute('data-three-stats');
  return raw ? (JSON.parse(raw) as Stats) : null;
}

async function open(page: Page, query: string, scenery = false) {
  await page.goto(`/spiel.html?${scenery ? '' : 'kulisse=aus&'}${query}`);
  await ready(page);
}

async function drawn(page: Page) {
  await expect
    .poll(async () => (await stats(page))?.passes ?? 0)
    .toBeGreaterThan(0);
  return (await stats(page))!;
}

async function settled(page: Page, timeout = 60000) {
  await expect(map(page)).toHaveAttribute('data-build-pending', 'false', {
    timeout,
  });
  await expect
    .poll(async () => (await stats(page))?.shadowReused ?? false)
    .toBe(true);
  return (await stats(page))!;
}

function record(page: Page, frames: number) {
  return map(page).evaluate(async (element, count) => {
    const seen: Stats[] = [];
    let last = '';
    while (seen.length < count) {
      await new Promise(requestAnimationFrame);
      const raw = element.dataset.threeStats ?? '';
      if (raw === last) continue;
      last = raw;
      seen.push(JSON.parse(raw) as Stats);
    }
    return seen;
  }, frames);
}

async function picture(page: Page) {
  const shot = await map(page).locator('canvas').screenshot();
  return `data:image/png;base64,${shot.toString('base64')}`;
}

async function compareShadows(page: Page, hour: number) {
  await open(page, `uhrzeit=${hour}&schatten=an`);
  await expect(map(page)).toHaveAttribute('data-build-pending', 'false');
  const enabled = await picture(page);
  const dialog = await openOptions(page, 'Ansicht');
  await dialog.getByRole('switch', { name: 'Schatten anzeigen' }).click();
  await closeOptions(page);
  await page.mouse.move(0, 0);
  await expect.poll(async () => (await stats(page))?.shadows).toBe(false);
  const disabled = await picture(page);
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
    [enabled, disabled],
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

test('instances repeated models and skips what is out of view', async ({
  page,
}) => {
  test.slow();
  await page.goto('/spiel.html?uhrzeit=12&schatten=an');
  await ready(page);
  const still = await settled(page, 100000);
  expect(still.groups).toBeGreaterThan(50);
  expect(still.instances).toBeGreaterThan(200);
  expect(still.culled).toBeGreaterThan(250);
  expect(still.geometries).toBeLessThan(still.meshes - 250);
  expect(still.drawCalls).toBeLessThan(430);
  expect(still.passes).toBeLessThanOrEqual(42);
});

test('switches model detail at nearly identical camera bounds', async ({
  page,
}) => {
  await open(page, 'uhrzeit=12&schatten=an');
  await settled(page);
  const zoom = async (scale: number) => {
    const before = (await stats(page))!.frames;
    const current = Number(await map(page).getAttribute('data-camera-scale'));
    await map(page)
      .locator('canvas')
      .dispatchEvent('wheel', {
        clientX: 720,
        clientY: 500,
        deltaY: 1000 * Math.log(current / scale),
      });
    await expect
      .poll(async () => (await stats(page))!.frames)
      .toBeGreaterThan(before);
    return (await settled(page)).triangles;
  };
  for (const boundary of [6, 16]) {
    const low = await zoom(boundary - 0.001);
    expect(await zoom(boundary + 0.001)).toBeGreaterThan(low);
    expect(await zoom(boundary - 0.001)).toBe(low);
  }
});

test('redraws the shadow map only while something in view changes', async ({
  page,
}) => {
  const warnings: string[] = [];
  page.on('console', (message) => {
    if (/THREE\.|WebGLProgram|WebGL: INVALID/.test(message.text()))
      warnings.push(message.text());
  });
  await open(page, 'uhrzeit=12&schatten=an');
  const still = await settled(page);
  expect(still.shadows).toBe(true);
  const turning = record(page, 6);
  await page.keyboard.press('.');
  const moved = await turning;
  expect(moved.some((frame) => !frame.shadowReused)).toBe(true);
  expect(Math.max(...moved.map((frame) => frame.drawCalls))).toBeGreaterThan(
    still.drawCalls,
  );
  const again = await settled(page);
  expect(again.drawCalls).toBeLessThan(220);
  expect(again.passes).toBeLessThanOrEqual(30);
  expect(warnings).toEqual([]);
});

test('keeps the same night lighting with shadows disabled', async ({
  page,
}) => {
  const night = await compareShadows(page, 2);
  expect(night.mean).toBeLessThan(0.3);
  expect(night.darker + night.brighter).toBeLessThan(0.002);
});

test('only darkens the map by day', async ({ page }) => {
  const day = await compareShadows(page, 10);
  expect(day.darker).toBeGreaterThan(0.005);
  expect(day.brighter).toBeLessThan(0.002);
});

for (const [mode, engine] of [
  ['an', 'three'],
  ['aus&renderer=direct', 'direct'],
])
  test(`moves running gear by pose matrices with ${engine}`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await open(page, `testebene=e2e-triebwerke&uhrzeit=12&schatten=${mode}`);
    await expect(map(page)).toHaveAttribute('data-engine', engine);
    const resume = page.getByRole('button', {
      name: 'Simulation fortsetzen',
      exact: true,
    });
    if (await resume.count()) await resume.click();
    const poses = async () =>
      JSON.parse((await map(page).getAttribute('data-pose-stats')) ?? '{}') as {
        rebuilds?: number;
        poses?: number;
      };
    await expect
      .poll(async () => (await poses()).poses ?? 0)
      .toBeGreaterThan(40);
    const fleetSize = 7;
    const initial = await poses();
    expect(initial.rebuilds).toBeLessThanOrEqual(4 * fleetSize);
    await expect
      .poll(async () => (await poses()).poses ?? 0)
      .toBeGreaterThan((initial.poses ?? 0) + 10 * fleetSize);
    expect((await poses()).rebuilds).toBe(initial.rebuilds);
    expect(errors).toEqual([]);
  });

test('casts tree and canopy shadows in the full scene and keeps them', async ({
  page,
}) => {
  test.slow();
  await open(page, 'uhrzeit=10&schatten=an', true);
  const still = await settled(page, 100000);
  expect(still.treeCards).toBeGreaterThan(10);
  expect(still.treeGroups).toBeGreaterThan(0);
  expect(still.treeGroups).toBeLessThanOrEqual(36 * BAKE_ELEVATIONS.length);
  const { network, seed } = createWorld();
  const sites = planVegetation(
    seed,
    vegetationArea(cameraBounds(network)),
    vegetationExclusions(network),
  );
  const planted = scenePlan(network)?.settlement?.trees.length ?? 0;
  const expected = sites.filter(castsOwnShadow).length + planted;
  const counts = await map(page).evaluate(({ dataset }) => ({
    models: Number(dataset.modelTreeCount),
    cards: Number(dataset.shadowTreeCount),
    forest: Number(dataset.forestModelCount),
  }));
  expect(counts.models + counts.cards).toBe(expected);
  expect(still.treeCards).toBeLessThanOrEqual(
    counts.cards * BAKE_ELEVATIONS.length,
  );
  expect(still.canopies).toBeGreaterThan(0);
  expect(still.canopies).toBeLessThan(counts.forest);
});

test('casts dense canopy shadows near the Falkenried sawmill', async ({
  page,
}) => {
  test.slow();
  await open(
    page,
    'station=falkenried&ansicht=saegewerk&uhrzeit=10&schatten=an',
    true,
  );
  const still = await settled(page, 100000);
  expect(still.canopies).toBeGreaterThan(100);
});

test('casts no shadows after sunset', async ({ page }) => {
  await open(page, 'uhrzeit=2&schatten=an');
  await expect(map(page)).toHaveAttribute('data-engine', 'three');
  expect((await drawn(page)).shadows).toBe(false);
});

test('toggles sunlight shadows in place and remembers the setting', async ({
  page,
}) => {
  await open(page, 'testebene=e2e-testgleis&uhrzeit=12');
  const canvas = map(page).locator('canvas');
  const original = await canvas.elementHandle();
  const state = async (enabled: boolean) => {
    await expect(map(page)).toHaveAttribute('data-engine', 'three');
    await expect
      .poll(() => stats(page))
      .toMatchObject({
        shadows: enabled,
        shadowMapAllocated: enabled,
      });
  };
  await state(false);
  const dialog = await openOptions(page, 'Ansicht');
  const toggle = dialog.getByRole('switch', { name: 'Schatten anzeigen' });
  for (const enabled of [true, false, true]) {
    await toggle.click();
    await state(enabled);
    expect(await original.evaluate((node) => node.isConnected)).toBe(true);
  }
  await closeOptions(page);
  await page.reload();
  await ready(page);
  await state(true);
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
