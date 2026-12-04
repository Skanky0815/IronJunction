import { LAB_CATALOGUE } from '../../src/review/asset-lab-catalogue';
import { test, expect } from '@playwright/test';

test('test track places, drags, turns, saves and removes assets without touching a game save', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/asset-lab.html');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-asset-count', '3');
  const savedBefore = await page.evaluate(() =>
    JSON.stringify(
      Object.entries(localStorage)
        .filter(([key]) => key !== 'ironjunction.assetLab.v1')
        .sort(),
    ),
  );
  await page.getByLabel('Objekt suchen', { exact: true }).fill('O-Wagen');
  await page
    .getByRole('button', { name: 'Objekt platzieren', exact: true })
    .click();
  await expect(page.locator('html')).toHaveAttribute('data-selected', 'O01');
  await page.locator('#x').fill('12');
  await page.locator('#x').dispatchEvent('change');
  await page.locator('#y').fill('3');
  await page.locator('#y').dispatchEvent('change');
  await page.getByRole('button', { name: '180° drehen', exact: true }).click();
  await expect(page.locator('#angle')).toHaveValue('180');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-asset-count', '4');
  const box = (await page.locator('canvas').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 48, box.y + box.height / 2, {
    steps: 5,
  });
  await page.mouse.up();
  await expect(page.locator('html')).toHaveAttribute('data-selected', 'T01');
  await expect(page.locator('#x')).toHaveValue('2');
  await expect(page.locator('#y')).toHaveValue('0');
  const selected = page.getByLabel('Platziertes Objekt auswählen', {
    exact: true,
  });
  await selected.selectOption('K01');
  await page.locator('#time').fill('20');
  await expect(page.locator('#phase')).toContainText('Kein erreichbarer');
  await selected.selectOption('T01');
  await page.locator('#x').fill('0');
  await page.locator('#x').dispatchEvent('change');
  await selected.selectOption('K01');
  await expect(page.locator('#phase')).toContainText('Wasser fassen');
  await selected.selectOption('T01');
  await page.getByRole('button', { name: 'Entfernen', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-asset-count', '3');
  await page
    .getByRole('button', { name: 'Aufstellung zurücksetzen', exact: true })
    .click();
  await expect(page.locator('#phase')).toContainText('Ruhelage');
  expect(
    await page.evaluate(() =>
      JSON.stringify(
        Object.entries(localStorage)
          .filter(([key]) => key !== 'ironjunction.assetLab.v1')
          .sort(),
      ),
    ),
  ).toBe(savedBefore);
  expect(errors).toEqual([]);
});

test('crane previews both swing directions and a white/red position lantern', async ({
  page,
}) => {
  await page.goto('/asset-lab.html');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('#phase')).toContainText('Laterne weiß');
  await page.locator('#time').fill('20');
  await expect(page.locator('#phase')).toContainText('Laterne rot');
  await page
    .getByRole('combobox', { name: 'Schwenkrichtung', exact: true })
    .selectOption('left');
  await expect(page.locator('#phase')).toContainText('Wasser fassen');
  await page
    .getByRole('combobox', { name: 'Schwenkrichtung', exact: true })
    .selectOption('right');
  await expect(page.locator('#phase')).toContainText('Wasser fassen');
  await page
    .getByRole('button', { name: 'Kran auf andere Gleisseite', exact: true })
    .click();
  await expect(page.locator('#y')).toHaveValue('3.8');
  await expect(page.locator('#phase')).toContainText('Wasser fassen');
  await page.getByRole('button', { name: 'Ruhelage', exact: true }).click();
  await expect(page.locator('#phase')).toContainText('Laterne weiß');
});

test('autocomplete places any catalog vehicle and existing track, building and nature assets', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/asset-lab.html');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  const options = await page
    .locator('#asset-options option')
    .evaluateAll((nodes) => nodes.map((n) => (n as HTMLOptionElement).value));
  expect(options.length).toBeGreaterThan(120);
  for (const name of [
    'Lok · S 1',
    'Lok · P 10 · nach 1920',
    'T11',
    'G8.1',
    'Gleis · Hauptsignal · zweiflügelig',
    'Gleis · Vorsignal',
    'Gleis · Länderbahn-Prellbock · Haltscheibe',
    'Gleis · Länderbahn-Prellbock · ohne Haltscheibe',
    'Gleis · Gerade 20 m',
    'Gleis · Bogen R 200 m',
    'Gleis · Weiche W07',
    'Gleis · Weichenlaterne links',
    'Stellwerk',
    'Natur · Eiche',
    'Natur · Mischwald',
  ]) {
    await page.getByLabel('Objekt suchen', { exact: true }).fill(name);
    await expect(
      page.getByRole('button', { name: 'Objekt platzieren', exact: true }),
    ).toBeEnabled();
    await page
      .getByRole('button', { name: 'Objekt platzieren', exact: true })
      .click();
    await expect(page.locator('html')).toHaveAttribute('data-asset-count', '4');
    await page.getByRole('button', { name: 'Entfernen', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-asset-count', '3');
  }
  await page.getByLabel('Objektgruppe', { exact: true }).selectOption('track');
  const trackLabels = Object.values(LAB_CATALOGUE)
    .filter((entry) => entry.category === 'track')
    .map((entry) => entry.label);
  await expect(page.locator('#asset-options option')).toHaveCount(
    trackLabels.length,
  );
  expect(
    await page
      .locator('#asset-options option')
      .evaluateAll((nodes) =>
        nodes.map((node) => (node as HTMLOptionElement).value),
      ),
  ).toEqual(trackLabels);
  expect(errors).toEqual([]);
});

test('placed object list removes hidden objects, supports delete and protects text editing', async ({
  page,
}) => {
  await page.goto('/asset-lab.html');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('[data-add]')).toHaveCount(0);
  const objects = page.getByLabel('Platziertes Objekt auswählen', {
    exact: true,
  });
  await expect(objects.locator('option')).toHaveCount(3);
  await objects.selectOption('G01');
  await expect(page.locator('#selection')).toHaveText('G01 · G-Wagen');
  await page.getByRole('button', { name: 'Entfernen', exact: true }).click();
  await expect(objects.locator('option')).toHaveCount(2);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(objects.locator('option')).toHaveCount(2);
  await expect(objects.locator('option[value="G01"]')).toHaveCount(0);
  await objects.selectOption('T01');
  await page.locator('#x').focus();
  await page.keyboard.press('Delete');
  await expect(objects.locator('option')).toHaveCount(2);
  await page.getByLabel('Objekt suchen', { exact: true }).fill('T11');
  await page.keyboard.press('Backspace');
  await expect(objects.locator('option')).toHaveCount(2);
  await objects.focus();
  await page.keyboard.press('Delete');
  await expect(objects.locator('option')).toHaveCount(1);
  await expect(page.locator('html')).toHaveAttribute('data-selected', 'K01');
  await page.keyboard.press('Delete');
  await expect(objects.locator('option')).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Entfernen', exact: true }),
  ).toBeDisabled();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(objects.locator('option')).toHaveCount(0);
  await page.getByLabel('Objekt suchen', { exact: true }).fill('T11');
  await page
    .getByRole('button', { name: 'Objekt platzieren', exact: true })
    .click();
  await expect(objects.locator('option')).toHaveCount(1);
});

test('animation controls follow the selected object and preserve individual preview states', async ({
  page,
}) => {
  await page.goto('/asset-lab.html');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  const selected = page.getByLabel('Platziertes Objekt auswählen', {
    exact: true,
  });
  await page.locator('#time').fill('20');
  await selected.selectOption('T01');
  await expect(page.locator('#crane-controls')).toBeHidden();
  await expect(page.locator('#timeline-controls')).toBeVisible();
  await expect(page.locator('#preview-empty')).toBeHidden();
  await expect(page.locator('#preview-state')).toHaveValue('halt');
  await expect(page.locator('#time')).toHaveAttribute('max', '8');
  await selected.selectOption('K01');
  await expect(page.locator('#time')).toHaveValue('20');
  await expect(page.locator('#phase')).toContainText('Wasser fassen');
  await page
    .getByLabel('Objekt suchen', { exact: true })
    .fill('Gleis · Hauptsignal · zweiflügelig');
  await page
    .getByRole('button', { name: 'Objekt platzieren', exact: true })
    .click();
  const signalId = await selected.inputValue();
  await expect(page.locator('#crane-controls')).toBeHidden();
  await expect(page.locator('#preview-state option')).toHaveCount(3);
  await page.locator('#preview-state').selectOption('diverging');
  await expect(page.locator('#phase')).toContainText('Hp 2');
  await expect(page.locator('#time')).toHaveAttribute('max', '1.5');
  await page.getByRole('button', { name: 'Abspielen', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Pausieren', exact: true }),
  ).toBeVisible();
  await selected.selectOption('K01');
  await expect(page.locator('#time')).toHaveValue('20');
  await expect(
    page.getByRole('button', { name: 'Abspielen', exact: true }),
  ).toBeVisible();
  await selected.selectOption(signalId);
  await expect(page.locator('#preview-state')).toHaveValue('diverging');
  await page
    .getByLabel('Objekt suchen', { exact: true })
    .fill('Gleis · Weiche W07');
  await page
    .getByRole('button', { name: 'Objekt platzieren', exact: true })
    .click();
  await expect(page.locator('#timeline-controls')).toBeHidden();
  await expect(page.locator('#preview-state option')).toHaveCount(2);
  await page.locator('#preview-state').selectOption('branch');
  await expect(page.locator('#phase')).toHaveText('Abzweig');
});

test('coaling setup previews stock, hand crane and wagon supply without changing the game save', async ({
  page,
}) => {
  await page.goto('/asset-lab.html?setup=coal');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-selected', 'B01');
  await expect(page.locator('#coal-controls')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute(
    'data-coal-material-count',
    '6',
  );
  await expect(page.locator('#crane-controls')).toBeHidden();
  await expect(page.locator('#time')).toHaveAttribute('max', '30');
  const before = await page.evaluate(() =>
    JSON.stringify(
      Object.entries(localStorage)
        .filter(([k]) => !k.startsWith('ironjunction.assetLab.'))
        .sort(),
    ),
  );
  await page.locator('#time').fill('20');
  await expect(page.locator('#phase')).toContainText('Kohle übergeben');
  await page.locator('#preview-state').selectOption('empty');
  await page.locator('#time').fill('20');
  await expect(page.locator('#phase')).toContainText('Kohlenbansen leer');
  await page.locator('#preview-state').selectOption('half');
  await page.locator('#time').fill('20');
  await expect(page.locator('#phase')).toContainText('50 %');
  const objects = page.getByLabel('Platziertes Objekt auswählen', {
    exact: true,
  });
  await objects.selectOption('T01');
  await page.locator('#x').fill('30');
  await page.locator('#x').dispatchEvent('change');
  await objects.selectOption('B01');
  await expect(page.locator('#phase')).toContainText(
    'Kein erreichbarer Kohlefüllpunkt',
  );
  await expect(objects.locator('option[value="O01"]')).toContainText(
    'Kohle-Nachschub',
  );
  await expect(objects.locator('option[value="A01"]')).toContainText(
    'Nachfüllgleis',
  );
  expect(
    await page.evaluate(() =>
      JSON.stringify(
        Object.entries(localStorage)
          .filter(([k]) => !k.startsWith('ironjunction.assetLab.'))
          .sort(),
      ),
    ),
  ).toBe(before);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('#preview-state')).toHaveValue('full');
});

test('coaling keeps a procedural fallback when material images are unavailable', async ({
  page,
}) => {
  await page.route(
    /(?:timber|brick|iron|coal|stone|paving)(?:@|%40)0\.25x[^/]*\.webp/,
    (route) => route.abort(),
  );
  await page.goto('/asset-lab.html?setup=coal');
  await expect(page.locator('html')).toHaveAttribute('data-lab-ready', 'true');
  await expect(page.locator('html')).toHaveAttribute(
    'data-coal-material-count',
    '0',
  );
  await page.locator('#time').fill('20');
  await expect(page.locator('#phase')).toContainText('Kohle übergeben');
  await expect(page.locator('canvas')).toBeVisible();
});

test('legacy building references use shared artwork and fall back to a plain block', async ({
  page,
}) => {
  await page.goto('/asset-lab.html');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-lab-ready', 'true');
  for (const name of ['Stellwerk', 'Sägewerk', 'Schotterwerk']) {
    await page.getByLabel('Objekt suchen', { exact: true }).fill(name);
    await page
      .getByRole('button', { name: 'Objekt platzieren', exact: true })
      .click();
  }
  await expect(html).toHaveAttribute(
    'data-scenery',
    'scenery:interlocking:art,scenery:quarry:art,scenery:sawmill:art',
  );
  await page.route(/(?:interlocking|sawmill|quarry).*\.webp(?:\?|$)/, (route) =>
    route.abort(),
  );
  await page.reload();
  await expect(html).toHaveAttribute('data-lab-ready', 'true');
  await expect(html).toHaveAttribute(
    'data-scenery',
    'scenery:interlocking:fallback,scenery:quarry:fallback,scenery:sawmill:fallback',
  );
});

test('vehicles use the shared vehicle artwork and fall back to the procedural shape', async ({
  page,
}) => {
  await page.goto('/asset-lab.html');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-lab-ready', 'true');
  for (const name of ['T11', 'G8.1', 'G-Wagen', 'O-Wagen']) {
    await page.getByLabel('Objekt suchen', { exact: true }).fill(name);
    await page
      .getByRole('button', { name: 'Objekt platzieren', exact: true })
      .click();
  }
  const drawn = (mode: string) =>
    ['g10', 'g10', 'g8', 'open', 't11', 't3']
      .map(
        (kind) =>
          `vehicle:${kind}:${kind === 't3' ? 'draft' : ['g10', 'open'].includes(kind) ? 'model' : mode}`,
      )
      .join(',');
  await expect(html).toHaveAttribute('data-vehicles', drawn('art'));
  await page.route('**/*-top*.webp*', (route) => route.abort());
  await page.reload();
  await expect(html).toHaveAttribute('data-lab-ready', 'true');
  await expect(html).toHaveAttribute('data-vehicles', drawn('fallback'));
});
