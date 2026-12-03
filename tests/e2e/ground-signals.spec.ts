import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { ready, saveCurrent, loadSaved } from './helpers';
import { createWorld } from '../../src/simulation/world';
import { signalHeadPoint } from '../../src/rendering/signal-placement';

test('both forms share the lab, mirror correctly and animate the blade through its settling phase', async ({
  page,
}, info) => {
  await page.goto('/asset-lab.html?setup=signals');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-lab-ready', 'true');
  await expect(html).toHaveAttribute(
    'data-ground-signal-objects',
    /ground-signal:low:mirrored/,
  );
  await expect(html).toHaveAttribute(
    'data-ground-signal-objects',
    /ground-signal:mast:normal/,
  );
  await page.screenshot({ path: info.outputPath('formsperrsignale-lab.png') });
  const selected = page.getByLabel('Platziertes Objekt auswählen', {
    exact: true,
  });
  for (const id of ['L01', 'M01']) {
    await selected.selectOption(id);
    await expect(page.locator('#time')).toHaveAttribute('max', '1.3');
    await page.locator('#preview-state').selectOption('proceed');
    await page.locator('#time').fill('0.76');
    const before = await html.getAttribute('data-ground-signal-objects');
    await page.locator('#time').fill('1.3');
    await expect(html).not.toHaveAttribute(
      'data-ground-signal-objects',
      before!,
    );
    await expect(html).toHaveAttribute(
      'data-ground-signal-objects',
      /clear:0.78540/,
    );
    await page.screenshot({
      path: info.outputPath('perspektive-' + id + '-frei.png'),
    });
    await page
      .getByRole('button', { name: '180° drehen', exact: true })
      .click();
    await expect(page.locator('#angle')).toHaveValue('180');
    await page.getByRole('button', { name: 'Abspielen', exact: true }).click();
    await expect(
      page.getByRole('button', { name: 'Abspielen', exact: true }),
    ).toBeVisible();
  }
  await selected.selectOption('M02');
  await page.getByRole('button', { name: 'Entfernen', exact: true }).click();
  await expect(html).toHaveAttribute('data-asset-count', '4');
});

test('the game uses both forms, picks their real head anchors and restores confirmed aspects after loading', async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?fahrplan=aus');
  await ready(page);
  await page.getByRole('button', { name: 'Simulation pausieren' }).click();
  const map = page.getByTestId('world-map'),
    network = createWorld().network;
  await expect(map).toHaveAttribute(
    'data-ground-signals',
    /SpS:ground-signal:low/,
  );
  await expect(map).toHaveAttribute(
    'data-ground-signals',
    /SpI:ground-signal:low/,
  );
  for (const id of ['SpI', 'SpS', 'SpM', 'SpD', 'Sp2o']) {
    const signal = network.signals.find((s) => s.id === id)!;
    const p = signalHeadPoint(network, signal);
    await focus(page, p);
    const box = (await map.boundingBox())!;
    const scale = Number(await map.getAttribute('data-camera-scale'));
    const tx = Number(await map.getAttribute('data-camera-x')),
      ty = Number(await map.getAttribute('data-camera-y'));
    await page.mouse.click(box.x + tx + p.x * scale, box.y + ty + p.y * scale);
    await expect(
      page.getByRole('heading', {
        name: 'Gleissperrsignal ' + id,
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      page.getByTestId(id === 'Sp2o' ? 'ground-art-mast' : 'ground-art-low'),
    ).toBeVisible();
    await map.screenshot({
      path: info.outputPath('formsperrsignal-' + id + '.png'),
    });
  }
  await expect(map).toHaveAttribute(
    'data-ground-signals',
    /SpM:ground-signal:low:mirrored/,
  );
  await expect(map).toHaveAttribute(
    'data-ground-signals',
    /SpD:ground-signal:low:mirrored/,
  );
  await saveCurrent(page);
  await page.reload();
  await loadSaved(page);
  await expect(map).toHaveAttribute(
    'data-ground-signals',
    /SpS:ground-signal:low:normal:halt:settled/,
  );
  expect(errors).toEqual([]);
});

test('a real interlocking command drives the shared blade and reduced motion snaps to the confirmed image', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?fahrplan=aus');
  await ready(page);
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await page
    .getByRole('button', { name: 'Ai Anschlüsse Industrie', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Hebel W05 umlegen', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Hebel W05 umlegen', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await page
    .getByRole('button', { name: 'Fahrstraße ab SpI sperren', exact: true })
    .click();
  await expect(page.getByTestId('prepared-route')).toContainText('SpI – Säge');
  await page
    .getByRole('button', { name: 'Signalhebel SpI umlegen', exact: true })
    .click();
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-ground-signals',
    /SpI:ground-signal:low:mirrored:clear:settled/,
  );
});

test('the handbook shows both new forms with both confirmed signal images', async ({
  page,
}, info) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Handbuch', exact: true }).click();
  const book = page.getByRole('dialog', { name: 'Handbuch', exact: true });
  await book.getByRole('tab', { name: 'Stellwerk', exact: true }).click();
  await book.getByText('Signalbilder', { exact: true }).click();
  await expect(book.getByTestId('ground-art-low')).toHaveCount(4);
  await expect(book.getByTestId('ground-art-mast')).toHaveCount(4);
  await expect(
    book.locator('[data-testid=ground-art-low][data-mirrored=true]'),
  ).toHaveCount(2);
  await book
    .getByTestId('ground-signal-figures')
    .screenshot({ path: info.outputPath('formsperrsignale-handbuch.png') });
});

async function focus(page: Page, p: { x: number; y: number }) {
  await page.getByRole('button', { name: 'Ansicht zurücksetzen' }).click();
  const map = page.getByTestId('world-map'),
    box = (await map.boundingBox())!;
  for (let i = 0; i < 10; i++) {
    const scale = Number(await map.getAttribute('data-camera-scale'));
    const tx = Number(await map.getAttribute('data-camera-x')),
      ty = Number(await map.getAttribute('data-camera-y'));
    await page.mouse.move(box.x + tx + p.x * scale, box.y + ty + p.y * scale);
    await page.mouse.wheel(0, -800);
    await expect
      .poll(async () => Number(await map.getAttribute('data-camera-scale')))
      .toBeGreaterThanOrEqual(Math.min(32, scale * 1.5));
  }
}

test('both forms keep their full geometry when shared material textures are unavailable', async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  let blocked = 0;
  await page.route(/\.webp(?:\?|$)/, (route) => {
    blocked++;
    return route.abort();
  });
  await page.goto('/asset-lab.html?setup=signals');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('html')).toHaveAttribute(
    'data-ground-signal-objects',
    /ground-signal:low:normal/,
  );
  await expect(page.locator('html')).toHaveAttribute(
    'data-ground-signal-objects',
    /ground-signal:mast:mirrored/,
  );
  expect(blocked).toBeGreaterThan(0);
  await page.screenshot({
    path: info.outputPath('formsperrsignale-fallback.png'),
  });
  expect(errors).toEqual([]);
});
