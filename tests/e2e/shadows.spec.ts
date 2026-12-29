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
  fieldDrawn?: boolean;
};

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
  await page.mouse.move(0, 0);
  const shot = await map(page).locator('canvas').screenshot();
  return `data:image/png;base64,${shot.toString('base64')}`;
}

function difference(page: Page, enabled: string, disabled: string) {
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
      };
    },
    [enabled, disabled],
  );
}

async function switchShadows(page: Page, enabled: boolean) {
  const frames = (await stats(page))!.frames;
  const dialog = await openOptions(page, 'Ansicht');
  await dialog.getByRole('switch', { name: 'Schatten anzeigen' }).click();
  await closeOptions(page);
  await expect
    .poll(async () => (await stats(page))!)
    .toMatchObject({ shadows: enabled });
  await expect
    .poll(async () => (await stats(page))!.frames)
    .toBeGreaterThan(frames);
  await expect(map(page)).toHaveAttribute('data-build-pending', 'false');
}

async function zoomTo(page: Page, scale: number) {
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
}

test('draws the map with Three.js and sun shadows, redraws them only on change, and switches detail', async ({
  page,
}) => {
  test.slow();
  const warnings: string[] = [];
  page.on('console', (message) => {
    if (/THREE\.|WebGLProgram|WebGL: INVALID/.test(message.text()))
      warnings.push(message.text());
  });
  await open(page, 'uhrzeit=12&schatten=an');
  await expect(map(page)).toHaveAttribute('data-engine', 'three');
  const first = await drawn(page);
  expect(first.shadows).toBe(true);
  expect(first.meshes).toBeGreaterThan(50);
  expect(first.drawCalls).toBeGreaterThan(first.passes);
  expect(first.fieldDrawn).toBe(false);
  const still = await settled(page);
  const turning = record(page, 6);
  await page.keyboard.press('.');
  const moved = await turning;
  expect(moved.some((frame) => !frame.shadowReused)).toBe(true);
  expect(Math.max(...moved.map((frame) => frame.drawCalls))).toBeGreaterThan(
    still.drawCalls,
  );
  await expect(map(page)).toHaveAttribute('data-camera-turning', 'false');
  const again = await settled(page);
  expect(again.drawCalls).toBeLessThan(220);
  expect(again.passes).toBeLessThanOrEqual(30);
  for (const boundary of [6, 16]) {
    const low = await zoomTo(page, boundary - 0.001);
    expect(await zoomTo(page, boundary + 0.001)).toBeGreaterThan(low);
    expect(await zoomTo(page, boundary - 0.001)).toBe(low);
  }
  expect(warnings).toEqual([]);
});

test('restores Three.js and sun shadows after losing the WebGL context', async ({
  page,
}) => {
  test.slow();
  await open(page, 'uhrzeit=12&schatten=an');
  await expect(map(page)).toHaveAttribute('data-engine', 'three');
  expect((await settled(page)).shadows).toBe(true);
  const canvas = map(page).locator('canvas');
  const previous = await canvas.evaluateHandle(
    async (element: HTMLCanvasElement) => {
      const extension = element
        .getContext('webgl2')
        ?.getExtension('WEBGL_lose_context');
      if (!extension) throw new Error('WEBGL_lose_context unavailable');
      await new Promise<void>((resolve) => {
        element.addEventListener('webglcontextlost', () => resolve(), {
          once: true,
        });
        extension.loseContext();
      });
      await new Promise(requestAnimationFrame);
      await new Promise<void>((resolve) => {
        element.addEventListener('webglcontextrestored', () => resolve(), {
          once: true,
        });
        extension.restoreContext();
      });
      return element;
    },
  );
  await expect
    .poll(() => previous.evaluate((node) => node.isConnected), {
      timeout: 60000,
    })
    .toBe(false);
  await expect(canvas).toHaveCount(1, { timeout: 60000 });
  await ready(page);
  await expect(map(page)).toHaveAttribute('data-engine', 'three');
  const restored = await drawn(page);
  expect(restored.shadows).toBe(true);
  expect(restored.shadowMapAllocated).toBe(true);
});

test('instances models, skips what is out of view and casts tree and canopy shadows in the full scene', async ({
  page,
}) => {
  test.slow();
  await open(page, 'uhrzeit=10&schatten=an', true);
  const still = await settled(page, 100000);
  expect(still.groups).toBeGreaterThan(50);
  expect(still.instances).toBeGreaterThan(200);
  expect(still.culled).toBeGreaterThan(250);
  expect(still.geometries).toBeLessThan(still.meshes - 250);
  expect(still.drawCalls).toBeLessThan(450);
  expect(still.passes).toBeLessThanOrEqual(42);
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

test('casts no shadows after sunset and keeps the same night lighting without them', async ({
  page,
}) => {
  await open(page, 'testebene=e2e-testgleis&uhrzeit=2&schatten=an');
  await expect(map(page)).toHaveAttribute('data-engine', 'three');
  expect((await drawn(page)).shadows).toBe(false);
  await expect(map(page)).toHaveAttribute('data-build-pending', 'false');
  const enabled = await picture(page);
  await switchShadows(page, false);
  const night = await difference(page, enabled, await picture(page));
  expect(night.mean).toBeLessThan(0.3);
  expect(night.darker + night.brighter).toBeLessThan(0.002);
});

test('toggles sunlight shadows in place and they only darken the map by day', async ({
  page,
}) => {
  await open(page, 'testebene=e2e-testgleis&uhrzeit=10');
  await expect(map(page)).toHaveAttribute('data-engine', 'three');
  const canvas = await map(page).locator('canvas').elementHandle();
  const state = (enabled: boolean) =>
    expect
      .poll(() => stats(page))
      .toMatchObject({ shadows: enabled, shadowMapAllocated: enabled });
  await state(false);
  await expect(map(page)).toHaveAttribute('data-build-pending', 'false');
  const disabled = await picture(page);
  await switchShadows(page, true);
  await settled(page);
  const day = await difference(page, await picture(page), disabled);
  expect(day.darker).toBeGreaterThan(0.002);
  expect(day.brighter).toBeLessThan(day.darker / 4);
  expect(await canvas!.evaluate((node) => node.isConnected)).toBe(true);
  const dialog = await openOptions(page, 'Ansicht');
  const toggle = dialog.getByRole('switch', { name: 'Schatten anzeigen' });
  for (const enabled of [false, true]) {
    await toggle.click();
    await state(enabled);
    expect(await canvas!.evaluate((node) => node.isConnected)).toBe(true);
  }
  await closeOptions(page);
});

async function waitForPoses(page: Page, after: number) {
  let snapshot = { poses: 0, rebuilds: 0 };
  await expect
    .poll(
      async () => {
        const value = await map(page).getAttribute('data-pose-stats');
        if (value) snapshot = JSON.parse(value);
        return snapshot.poses;
      },
      {
        timeout: 45000,
        message: 'Running gear should advance beyond ' + after + ' poses',
      },
    )
    .toBeGreaterThan(after);
  return snapshot;
}

for (const [mode, engine] of [
  ['an', 'three'],
  ['aus&renderer=direct', 'direct'],
])
  test(`moves running gear by pose matrices with ${engine}`, async ({
    page,
  }) => {
    test.slow();
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await open(page, `testebene=e2e-triebwerke&uhrzeit=12&schatten=${mode}`);
    await expect(map(page)).toHaveAttribute('data-engine', engine);
    await expect(map(page)).toHaveAttribute('data-build-pending', 'false', {
      timeout: 60000,
    });
    const resume = page.getByRole('button', {
      name: 'Simulation fortsetzen',
      exact: true,
    });
    const running = page.getByRole('button', {
      name: 'Simulation pausieren',
      exact: true,
    });
    await expect(resume.or(running)).toBeVisible();
    if (await resume.isVisible()) await resume.click();
    await expect(running).toBeVisible();
    const fleetSize = 7;
    const initial = await waitForPoses(page, 40);
    expect(initial.rebuilds).toBeLessThanOrEqual(4 * fleetSize);
    const moved = await waitForPoses(page, initial.poses + 10 * fleetSize);
    expect(moved.rebuilds).toBe(initial.rebuilds);
    expect(errors).toEqual([]);
  });
