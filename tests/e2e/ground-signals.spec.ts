import { signalPose } from '../../src/rendering/signal-placement';
import { signalYawLabel } from '../../src/rendering/semaphore-model';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { ready, saveCurrent, loadSaved, mapXY, syncView } from './helpers';
import { createWorld } from '../../src/simulation/world';
import { signalHeadPoint } from '../../src/rendering/signal-placement';

const yawOf = (id: string) => {
  const network = createWorld().network;
  return signalYawLabel(
    signalPose(
      network,
      network.signals.find((s) => s.id === id)!,
    ).yaw,
  );
};

test('both forms share the lab, turn with the travel direction and animate the blade through its settling phase', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=signals');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-lab-ready', 'true');
  await expect(html).toHaveAttribute(
    'data-ground-signal-objects',
    /ground-signal:low:yaw23/,
  );
  await expect(html).toHaveAttribute(
    'data-ground-signal-objects',
    /ground-signal:mast:yaw-23/,
  );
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
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?fahrplan=aus&kulisse=aus');
  await ready(page);
  await expect(
    page.getByRole('button', { name: 'Simulation fortsetzen', exact: true }),
  ).toBeVisible();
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
  for (const id of ['SpS', 'Sp3o']) {
    const signal = network.signals.find((s) => s.id === id)!;
    await syncView(page);
    const p = signalHeadPoint(network, signal);
    await focus(page, p);

    await page.mouse.click(...(await mapXY(page, p.x, p.y)));
    await expect(
      page.getByRole('heading', {
        name: 'Gleissperrsignal ' + id,
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      page.getByTestId(id === 'Sp3o' ? 'ground-art-mast' : 'ground-art-low'),
    ).toBeVisible();
  }
  await expect(map).toHaveAttribute(
    'data-ground-signals',
    new RegExp(`SpM:ground-signal:low:${yawOf('SpM')}:`),
  );
  await expect(map).toHaveAttribute(
    'data-ground-signals',
    new RegExp(`SpD:ground-signal:low:${yawOf('SpD')}:`),
  );
  await saveCurrent(page);
  await page.reload();
  await loadSaved(page);
  await expect(map).toHaveAttribute(
    'data-ground-signals',
    new RegExp(`SpS:ground-signal:low:${yawOf('SpS')}:halt:settled`),
  );
  expect(errors).toEqual([]);
});

test('a real interlocking command drives the shared blade and reduced motion snaps to the confirmed image', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?fahrplan=aus&kulisse=aus');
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
    new RegExp(`SpI:ground-signal:low:${yawOf('SpI')}:clear:settled`),
  );
});

test('the handbook shows both new forms with both confirmed signal images', async ({
  page,
}) => {
  await page.goto('/?kulisse=aus');
  await page.getByRole('button', { name: 'Handbuch', exact: true }).click();
  const book = page.getByRole('dialog', { name: 'Handbuch', exact: true });
  await book.getByRole('tab', { name: 'Stellwerk', exact: true }).click();
  await book.getByText('Signalbilder', { exact: true }).click();
  await expect(book.getByTestId('ground-art-low')).toHaveCount(2);
  await expect(book.getByTestId('ground-art-mast')).toHaveCount(2);
  await expect(
    book.locator('[data-testid=ground-art-low][data-view=front]'),
  ).toHaveCount(2);
  await book.getByTestId('ground-signal-figures').waitFor();
});

async function focus(page: Page, p: { x: number; y: number }) {
  await page.getByRole('button', { name: 'Ansicht zurücksetzen' }).click();
  const map = page.getByTestId('world-map');
  for (let i = 0; i < 10; i++) {
    const scale = Number(await map.getAttribute('data-camera-scale'));
    if (scale >= 32) return;

    await page.mouse.move(...(await mapXY(page, p.x, p.y)));
    await page.mouse.wheel(0, -800);
    await expect
      .poll(async () => Number(await map.getAttribute('data-camera-scale')))
      .toBeGreaterThanOrEqual(Math.min(32, scale * 1.5));
  }
}

test('both forms keep their full geometry when shared material textures are unavailable', async ({
  page,
}) => {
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
    /ground-signal:low:yaw-23/,
  );
  await expect(page.locator('html')).toHaveAttribute(
    'data-ground-signal-objects',
    /ground-signal:mast:yaw23/,
  );
  expect(blocked).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});
