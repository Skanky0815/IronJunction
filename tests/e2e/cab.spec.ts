import { t161Layout } from '../../src/rendering/t161-cab-layout';
import { t11Layout } from '../../src/rendering/t11-cab-layout';
import { t3Layout } from '../../src/rendering/t3-cab-layout';
import { cabPosition, cabProjector } from '../../src/rendering/cab-projection';
import { test, expect } from '@playwright/test';
import { openTestLevel, selectVehicle, T3 } from './helpers';
test('T 3 changes camera in the existing map and retains its driving panel', async ({
  page,
}) => {
  await openTestLevel(page, 'e2e-testgleis');
  await selectVehicle(page, T3);
  const click = (name: string) =>
    page.getByRole('button', { name, exact: true }).click();
  await click('Lok übernehmen');
  const map = page.getByTestId('world-map');
  const panel = page.getByRole('region', { name: 'Fahrpult T 3' });
  const inspector = page.locator('.inspector');
  await expect(inspector).toBeVisible();
  const width = await map.evaluate((element) => element.clientWidth);
  await click('Führerstand');
  await expect(inspector).toBeHidden();
  await expect
    .poll(() => map.evaluate((element) => element.clientWidth))
    .toBeGreaterThan(width);
  await expect(map).toHaveCSS('pointer-events', 'none');
  await expect(panel).toBeInViewport({ ratio: 1 });
  const stats = page.getByRole('status', { name: 'Bilder pro Sekunde' });
  await page.keyboard.press('F3');
  await expect(stats).toContainText(/Draw Calls[\d.]+Dreiecke[\d.]+/);
  await expect(stats).toContainText('400–850 m');
  await expect(stats).toContainText('Bauten & Anlagen');
  await expect(stats).toContainText('Vegetation');
  const breakdown = await page.locator('.world-view').evaluate((node) => {
    const { totalTriangles, cost } = JSON.parse(
      node.getAttribute('data-three-stats')!,
    );
    return { totalTriangles, counts: Object.values(cost) as number[] };
  });
  expect(breakdown.counts.every((n) => n >= 0)).toBe(true);
  expect(breakdown.counts.reduce((sum, n) => sum + n, 0)).toBe(
    breakdown.totalTriangles,
  );
  await page.keyboard.press('F3');
  await expect(stats).toBeHidden();
  const view = page.locator('.cab-pan');
  const normal = await view.getAttribute('data-yaw');
  await click('Fahrpult');
  await expect(panel.getByRole('meter', { name: 'Kessel' })).toBeVisible();
  await click('Fahrpult');
  await expect(panel.getByRole('meter', { name: 'Kessel' })).toBeHidden();
  await page.keyboard.press('ArrowLeft');
  await expect(view).toHaveAttribute('data-side', '-1');
  await page.keyboard.press('ArrowRight');
  await expect(view).toHaveAttribute('data-side', '1');
  await expect
    .poll(
      async () => {
        const canvasBox = await map.locator('canvas').boundingBox();
        if (!canvasBox) throw Error('Kartenansicht fehlt.');
        const image = await page.screenshot({
          clip: {
            x: canvasBox.x + canvasBox.width * 0.76,
            y: canvasBox.y + canvasBox.height * 0.58,
            width: canvasBox.width * 0.18,
            height: canvasBox.height * 0.1,
          },
        });
        return page.evaluate(async (data) => {
          const img = new Image();
          img.src = 'data:image/png;base64,' + data;
          await img.decode();
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d')!;
          ctx.drawImage(img, 0, 0, 100, 50);
          const pixels = ctx.getImageData(0, 0, 100, 50).data;
          const tones = new Set<number>();
          for (let i = 1; i < pixels.length; i += 4) tones.add(pixels[i]);
          return tones.size;
        }, image.toString('base64'));
      },
      {
        timeout: 45_000,
        message:
          'Rendered terrain beside the T 3 cab must show more than ten green tones',
      },
    )
    .toBeGreaterThan(10);
  const box = await view.boundingBox();
  if (!box) throw Error('Führerstand fehlt.');
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down({ button: 'right' });
  await page.mouse.move(x + 90, y + 40);
  await page.mouse.up({ button: 'right' });
  await expect(view).not.toHaveAttribute('data-yaw', '0');
  const yaw = await view.getAttribute('data-yaw');
  await page.mouse.move(x, y);
  await expect(view).toHaveAttribute('data-yaw', yaw!);
  await click('Geradeaus');
  await expect(view).toHaveAttribute('data-yaw', '0');
  await click('Feuerbüchse');
  await expect(view).not.toHaveAttribute('data-yaw', '0');
  await expect(view).not.toHaveAttribute('data-yaw', normal!);
  await click('Armaturen');
  await expect(view).toHaveAttribute('data-yaw', normal!);
  await click('Außenansicht');
  await expect(inspector).toBeVisible();
  await expect(inspector).toContainText('Tenderlok T 3');
  await expect(map).not.toHaveCSS('pointer-events', 'none');
  await expect(panel).toBeInViewport({ ratio: 1 });
});

test('operates the moving controls in the T3 without opening the sliders', async ({
  page,
}) => {
  await openTestLevel(page, 'e2e-testgleis');
  await selectVehicle(page, T3);
  const click = (name: string) =>
    page.getByRole('button', { name, exact: true }).click();
  await click('Lok übernehmen');
  await click('Führerstand');
  const view = page.locator('.cab-pan'),
    panel = page.getByRole('region', { name: 'Fahrpult T 3' });
  const rect = (await view.boundingBox())!;
  const project = cabProjector(t3Layout, cabPosition(t3Layout, 0), rect);
  const drag = async (
    kind: string,
    p: { x: number; y: number },
    dx: number,
    dy: number,
  ) => {
    const x = rect.x + p.x,
      y = rect.y + p.y;
    await page.mouse.move(x, y);
    await expect(view).toHaveAttribute('data-control', kind);
    await page.mouse.down();
    await page.mouse.move(x + dx * rect.height, y + dy * rect.height, {
      steps: 6,
    });
    await page.mouse.up();
  };
  for (const [angle, state] of [
    [0.65, 'offen'],
    [0.03, 'zu'],
  ] as const) {
    const grip = project(
      -2.259,
      -0.41 - 0.435 * Math.sin(angle),
      1.55 + 0.435 * Math.cos(angle),
    );
    await page.mouse.move(rect.x + grip.x, rect.y + grip.y);
    await expect(view).toHaveAttribute('data-control', 'drains');
    await page.mouse.click(rect.x + grip.x, rect.y + grip.y);
    await expect(panel).toContainText('Zylinderhähne ' + state);
  }
  await drag('direction', project(-2.355, 0.701, 2.135), 0, -0.16);
  await expect(panel).toContainText(/Steuerung \+5\d/);
  await drag('brake', project(-2.09, 0.82, 2.42), 0.16, 0);
  await expect(panel).toContainText('Zugbremse 0%');
  await drag('throttle', project(-2.383, 0, 2.075), -0.06, 0);
  await expect(panel).toContainText(/Regler 5\d%/);
  await drag('locoBrake', project(-2.02, 1.04, 2.55), -0.05, 0);
  await expect(panel).toContainText(/Lokbremse 4\d%/);
  await expect(panel).toContainText(/Regler 5\d%/);
  await click('Rückwand');
  const hub = project(-2.355, 0.701, 2.135);
  await page.mouse.move(rect.x + hub.x, rect.y + hub.y);
  await expect(view).not.toHaveAttribute('data-control', 'direction');
});

test('T 11 takes its own camera and projects the cylinder drain lever beside the firebox', async ({
  page,
}) => {
  await openTestLevel(page, 'e2e-t11-cab', false);
  await selectVehicle(page, 'T 11 · 7510');
  const click = (name: string) =>
    page.getByRole('button', { name, exact: true }).click();
  await click('Lok übernehmen');
  await click('Führerstand');
  const panel = page.getByRole('region', { name: 'Fahrpult T 11' });
  const pan = page.locator('.cab-pan'),
    rect = (await pan.boundingBox())!;
  const project = cabProjector(t11Layout, cabPosition(t11Layout, 0), rect);
  const p = project(
    -2.555,
    -0.408 - 0.456 * Math.sin(0.65),
    1.685 + 0.456 * Math.cos(0.65),
  );
  await page.mouse.move(rect.x + p.x, rect.y + p.y);
  await expect(pan).toHaveAttribute('data-control', 'drains');
  await page.mouse.click(rect.x + p.x, rect.y + p.y);
  await expect(panel).toContainText('Zylinderhähne offen');
  await click('Rückwand');
  await page.mouse.move(rect.x + p.x, rect.y + p.y);
  await expect(pan).not.toHaveAttribute('data-control', 'drains');
});

for (const level of ['e2e-rangierfunk', 'e2e-hafenfunk']) {
  test(
    'radio stays in view across cab cameras · ' + level,
    async ({ page }) => {
      await openTestLevel(page, level, false);
      await page.keyboard.press('n');
      const button = (name: string) =>
        page.getByRole('button', { name, exact: true });
      await button('Lok übernehmen').click();
      const radio = page.getByRole('region', { name: 'Funk an Stellwerk' });
      await expect(button('Funk · F')).toBeVisible();
      await page.keyboard.press('f');
      await expect(radio).toBeInViewport({ ratio: 1 });
      await button('Führerstand').click();
      await expect(radio).toBeInViewport({ ratio: 1 });
      await page.keyboard.press('Escape');
      await expect(radio).toBeHidden();
      await expect(button('Außenansicht')).toBeVisible();
    },
  );
}

test('operates the T 16.1 in Westhafen through the 3D controls', async ({
  page,
}) => {
  await openTestLevel(page, 'e2e-hafenfunk', false);
  await page.keyboard.press('n');
  const click = (name: string) =>
    page.getByRole('button', { name, exact: true }).click();
  await click('Lok übernehmen');
  await click('Führerstand');
  const panel = page.getByRole('region', { name: 'Fahrpult T 16.1' });
  const view = page.locator('.cab-pan'),
    rect = (await view.boundingBox())!;
  const project = cabProjector(t161Layout, cabPosition(t161Layout, 0), rect);
  const { targets, wheel } = t161Layout.controls(project, {
    locomotiveId: 'hafen-t16',
    brake: 100,
    locoBrake: 0,
    pipeBar: 3.5,
    trainBar: 3.8,
    directBar: 0,
    boilerBar: 12,
    direction: 0,
    throttle: 0,
    drainsOpen: false,
  });
  for (const { kind, path } of targets) {
    const { x, y } = path.at(-1)!;
    await page.mouse.move(rect.x + x, rect.y + y);
    await expect(view).toHaveAttribute('data-control', kind);
    if (kind === 'drains') await page.mouse.click(rect.x + x, rect.y + y);
  }
  await expect(panel).toContainText('Zylinderhähne offen');
  const x = rect.x + wheel!.hub.x,
    y = rect.y + wheel!.hub.y;
  await page.mouse.move(x, y);
  await expect(view).toHaveAttribute('data-control', 'direction');
  await page.mouse.down();
  await page.mouse.move(x, y - rect.height * 0.1, { steps: 5 });
  await page.mouse.up();
  await expect(panel).toContainText(/Steuerung \+[1-9]/);
});
