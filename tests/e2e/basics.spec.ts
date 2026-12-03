import { test, expect } from '@playwright/test';
import {
  T3,
  closeOptions,
  loadSaved,
  loadScenario,
  saveCurrent,
  dispatch,
  openOptions,
  openSwitchW01,
  point,
  ready,
  selectVehicle,
} from './helpers';

test('smoke: canvas, camera, inspector, rolling stock, turnout geometry and save round trip', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/?fahrplan=aus');
  await ready(page);
  await expect(
    page.getByRole('heading', { name: 'Tenderlok T 3' }),
  ).toBeVisible();
  await expect(page.locator('.type-pill')).toContainText('DAMPFLOKOMOTIVE');
  await expect(page.locator('.specs')).toContainText('Kohlevorrat');
  for (const label of ['Kohlevorrat', 'Wasservorrat']) {
    const gauge = page.getByRole('meter', { name: label, exact: true });
    await expect(gauge).toBeVisible();
    const maximum = Number(await gauge.getAttribute('max'));
    await expect(gauge).toHaveAttribute('value', String(maximum / 2));
    await expect(gauge).toHaveAttribute('aria-valuetext', /50 %/);
  }

  await expect(page.locator('canvas')).toBeVisible();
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
  await page.getByRole('button', { name: 'Simulation pausieren' }).click();
  await expect(
    page.getByText('Simulation pausiert', { exact: false }),
  ).toBeVisible();
  await page.getByRole('button', { name: '4×', exact: true }).click();
  await expect(
    page.getByRole('button', { name: '4×', exact: true }),
  ).toHaveClass('active');
  await saveCurrent(page);
  await page.reload();
  await expect(
    page.getByRole('button', { name: '1×', exact: true }),
  ).toHaveClass('active');
  await loadSaved(page);
  await expect(
    page.getByRole('button', { name: '4×', exact: true }),
  ).toHaveClass('active');
  await expect(
    page.getByRole('button', { name: 'Simulation fortsetzen' }),
  ).toBeVisible();
  await openSwitchW01(page);
  await expect(page.getByRole('heading', { name: 'Weiche W01' })).toBeVisible();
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
    .filter({ hasText: 'W02' })
    .click();
  await expect(page.getByRole('heading', { name: 'Weiche W02' })).toBeVisible();
  await page.getByRole('button', { name: 'Fahrzeuge 7', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Dein Fahrzeugpark 07' }),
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

test('couples, reverses and splits a consist through the inspector', async ({
  page,
}) => {
  await loadScenario(page, 't3BeforeWagonsOnGl2');
  await selectVehicle(page, T3);
  await expect(page.locator('.order-status')).toContainText(
    'Halt vor belegtem Gleis',
  );
  await page.getByRole('button', { name: 'Ankuppeln', exact: true }).click();
  await expect(page.locator('.consist-heading')).toContainText('4 Fzg.');
  await page
    .getByRole('button', { name: 'Richtung wechseln', exact: true })
    .click();
  await expect(
    page.locator('.consist-list').getByRole('button').first(),
  ).toContainText('T 3');
  await page.getByRole('button', { name: 'Nach Fahrzeug 1 trennen' }).click();
  await expect(page.locator('.consist-heading')).toContainText('1 Fzg.');
});

test('stop button starts service braking and ends without a route', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  await ready(page);
  await page
    .locator('.vehicle-details')
    .getByRole('button', { name: 'Fahrziel setzen', exact: true })
    .click();
  await dispatch(page, 560, 350);
  const speed = page.getByTestId('speed');
  await expect
    .poll(async () => parseFloat((await speed.textContent()) ?? ''))
    .toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Anhalten', exact: true }).click();
  await expect(page.locator('.order-status')).toContainText('Angehalten');
  await expect(
    page.getByRole('button', { name: 'Betriebsprotokoll öffnen' }),
  ).toHaveAttribute('title', 'Betriebsbremsung abgeschlossen.');
  await expect(speed).toHaveText('0 km/h');
  await expect(page.getByTestId('reservation-status')).toContainText(
    'Keine Fahrstraße',
  );
});

test('selected locomotive shows its journey target in the inspector and on the map (#23)', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  await ready(page);
  const map = page.getByTestId('world-map'),
    target = page.getByTestId('journey-target');
  await expect(target).toContainText('Kein Fahrtziel');
  await expect(map).toHaveAttribute('data-journey-target', '');
  await page
    .locator('.vehicle-details')
    .getByRole('button', { name: 'Fahrziel setzen', exact: true })
    .click();
  await dispatch(page, 560, 350);
  await expect(target).toContainText('Fahrtziel: Gleis 1 · Durchfahrt');
  await expect(target).toHaveAttribute('data-target-kind', 'journey');
  await expect(map).toHaveAttribute('data-journey-target', /^g1:\d+\.\d$/);
  await point(page, 560, 350);
  await expect(page.locator('.inspector')).toHaveCount(0);
  await expect(map).toHaveAttribute('data-journey-target', '');
  await selectVehicle(page, T3);
  await expect(map).toHaveAttribute('data-journey-target', /^g1:/);
  await page.getByRole('button', { name: 'Anhalten', exact: true }).click();
  await expect(target).toContainText('Kein Fahrtziel', { timeout: 20000 });
  await expect(map).toHaveAttribute('data-journey-target', '');
});

test('target behind the locomotive reverses it automatically (#25)', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  await ready(page);
  await page
    .locator('.vehicle-details')
    .getByRole('button', { name: 'Fahrziel setzen', exact: true })
    .click();
  await dispatch(page, 130, 350);
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-journey-target',
    /^west:60/,
  );
  await expect(page.getByTestId('journey-target')).toContainText(
    /Fahrtziel: Westliche Zufahrt\s*60 m/,
  );
  await expect(page.getByText('In Fahrt').first()).toBeVisible();
});

test('configure recurring passenger service, inspect T11 and save its timetable', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  await page.getByRole('button', { name: 'Fahrplan', exact: true }).click();
  await page.getByRole('tab', { name: 'Personen', exact: true }).click();
  await page
    .getByRole('button', { name: 'Personenzug T 11 einsetzen', exact: true })
    .click();
  await expect(page.getByLabel('Personenzugtakt')).toHaveValue('900');
  await page.getByLabel('Personenzugtakt').selectOption('600');
  await page.getByRole('button', { name: 'Fahrzeuge 12', exact: true }).click();
  await page
    .getByRole('button', { name: /Tenderlok T 11 K.P.E.V. T 11/ })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Tenderlok T 11', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('status', {
      name: 'Betriebsart des Streckendienstes',
      exact: true,
    }),
  ).toHaveAttribute('data-movement-mode', 'train');
  await saveCurrent(page);
  await loadSaved(page);
  await page.getByRole('button', { name: 'Fahrplan', exact: true }).click();
  await page.getByRole('tab', { name: 'Personen', exact: true }).click();
  await expect(page.getByLabel('Personenzugtakt')).toHaveValue('600');
});

test('map toggle switches hide overlays without releasing routes or changing the camera', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  const map = page.getByTestId('world-map');
  await ready(page);
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await page
    .getByRole('button', { name: 'Fahrstraße ab A/SpW sperren', exact: true })
    .click();
  const camera = await map.evaluate((el) => [
    el.dataset.cameraScale,
    el.dataset.cameraX,
    el.dataset.cameraY,
  ]);
  await openOptions(page);
  for (const [name, attribute] of [
    ['Fahrstraßen bei Hover hervorheben', 'data-routes-highlighted'],
    ['Signale und Weichen bei Hover hervorheben', 'data-signals-highlighted'],
  ]) {
    const toggle = page.getByRole('switch', { name, exact: true });
    await expect(toggle).toBeChecked();
    await toggle.click();
    await expect(toggle).not.toBeChecked();
    await expect(map).toHaveAttribute(attribute, 'false');
    await expect(page.getByTestId('prepared-route')).toContainText(
      'A/SpW – Gl1',
    );
    await toggle.click();
    await expect(toggle).toBeChecked();
    await expect(map).toHaveAttribute(attribute, 'true');
  }
  const names = page.getByRole('switch', {
    name: 'Gleisnamen anzeigen',
    exact: true,
  });
  await expect(names).not.toBeChecked();
  await expect(map).toHaveAttribute('data-track-names-visible', 'false');
  await expect(page.locator('.track-nameplates')).toBeHidden();
  await names.click();
  await expect(map).toHaveAttribute('data-track-names-visible', 'true');
  await expect(page.locator('.track-nameplates')).toBeVisible();
  await names.click();
  await expect(map).toHaveAttribute('data-track-names-visible', 'false');
  const blocks = page.getByRole('switch', {
    name: 'Blockabschnitte und Signalmarker anzeigen',
    exact: true,
  });
  await expect(blocks).not.toBeChecked();
  await expect(map).toHaveAttribute('data-blocks-visible', 'false');
  await blocks.click();
  await expect(blocks).toBeChecked();
  await expect(map).toHaveAttribute('data-blocks-visible', 'true');
  await blocks.click();
  await expect(map).toHaveAttribute('data-blocks-visible', 'false');
  await expect(
    page.getByRole('switch', { name: 'Haltetafeln und Prellböcke anzeigen' }),
  ).toHaveCount(0);
  await page
    .getByRole('button', { name: 'Optionen schließen', exact: true })
    .click();
  await expect
    .poll(() =>
      map.evaluate((el) => [
        el.dataset.cameraScale,
        el.dataset.cameraX,
        el.dataset.cameraY,
      ]),
    )
    .toEqual(camera);
});

test('options popup controls interlocking mode and hover-only equipment and route markers', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  const map = page.getByTestId('world-map');
  const popup = await openOptions(page, 'Stellwerk');
  const mode = page.getByLabel('Stellwerksbedienung', { exact: true });
  await mode.selectOption('automatic');
  await expect(mode).toHaveValue('automatic');
  await mode.selectOption('manual');
  await popup.press('Escape');
  await expect(popup).toHaveCount(0);
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  const route = page.getByRole('button', {
    name: 'Fahrstraße ab A/SpW sperren',
    exact: true,
  });
  await route.hover();
  await expect(map).toHaveAttribute('data-hovered-route', /^A:/);
  await page
    .getByRole('button', { name: 'Hebel W01 umlegen', exact: true })
    .hover();
  await expect(map).toHaveAttribute('data-hovered-route', '');
  await expect(map).toHaveAttribute('data-hovered-lever', 'switch:W01');
  await openOptions(page);
  await page
    .getByRole('switch', {
      name: 'Signale und Weichen bei Hover hervorheben',
      exact: true,
    })
    .click();
  await expect(map).toHaveAttribute('data-signals-highlighted', 'false');
  await page
    .getByRole('button', { name: 'Optionen schließen', exact: true })
    .click();
  const buttons = page
    .getByRole('region', { name: 'Fahrstraße sperren', exact: true })
    .getByRole('button');
  const first = await buttons.nth(0).boundingBox(),
    second = await buttons.nth(1).boundingBox();
  expect(first!.width).toBeLessThan(95);
  expect(Math.abs(first!.x - second!.x)).toBeLessThan(2);
  expect(second!.y).toBeGreaterThan(first!.y + 40);
});

test('selection frame option hides vehicle and interlocking frames while keeping selection and camera', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-selection-frame-count', '1');
  await page
    .getByRole('button', { name: 'Simulation pausieren', exact: true })
    .click();
  const camera = await map.getAttribute('data-camera-scale');
  const toggle = async () => {
    await openOptions(page);
    await page
      .getByRole('switch', { name: 'Auswahlrahmen anzeigen', exact: true })
      .click();
    await page
      .getByRole('button', { name: 'Optionen schließen', exact: true })
      .click();
  };
  await toggle();
  await expect(map).toHaveAttribute('data-selection-frame-count', '0');
  await expect(
    page.getByRole('heading', { name: 'Tenderlok T 3', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await expect(map).toHaveAttribute('data-selection-frame-count', '0');
  await expect(
    page.getByRole('heading', { name: 'Falkenried West', exact: true }),
  ).toBeVisible();
  await toggle();
  await expect(map).toHaveAttribute('data-selection-frame-count', '1');
  await toggle();
  await page.getByRole('button', { name: 'Fahrzeuge 7', exact: true }).click();
  await page.getByRole('button', { name: /Om 41201/ }).click();
  await expect(map).toHaveAttribute('data-selection-frame-count', '0');
  await toggle();
  await expect(map).toHaveAttribute('data-selection-frame-count', '1');
  await expect(map).toHaveAttribute('data-camera-scale', camera!);
});

test('in-game handbook explains the interlocking with real graphics and vehicle control', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  await page.getByRole('button', { name: 'Handbuch', exact: true }).click();
  await page
    .getByRole('dialog', { name: 'Handbuch', exact: true })
    .getByRole('tab', { name: 'Stellwerk', exact: true })
    .click();
  const interlocking = page.getByTestId('handbook-interlocking');
  await expect(interlocking).toBeVisible();
  await interlocking.getByText('Signalbilder', { exact: true }).click();
  await expect(
    interlocking.getByRole('img', { name: 'Hp 2 · Langsamfahrt (Abzweig)' }),
  ).toBeVisible();
  await interlocking.getByText('Fahrstraßenschalter', { exact: true }).click();
  await expect(interlocking.locator('.hb-route-state')).toHaveCount(9);
  await interlocking.getByText('Die vier Stellwerke', { exact: true }).click();
  await expect(interlocking.locator('.hb-table tbody tr')).toHaveCount(4);
  await expect(interlocking.getByRole('link')).toHaveCount(0);
  await page
    .getByRole('dialog', { name: 'Handbuch', exact: true })
    .getByRole('tab', { name: 'Betrieb', exact: true })
    .click();
  const operations = page.getByTestId('handbook-operations');
  await expect(operations).toContainText('Gleis 1');
  await operations.getByText('Kassenbuch und Kosten', { exact: true }).click();
  await expect(operations).toContainText('Du startest mit 25.000 M');
  await page
    .getByRole('dialog', { name: 'Handbuch', exact: true })
    .getByRole('tab', { name: 'Fahrzeuge', exact: true })
    .click();
  const vehicles = page.getByTestId('handbook-vehicles');
  await expect(
    vehicles.getByText('„Fahrziel setzen“ und auf das Zielgleis klicken.'),
  ).toBeVisible();
  await expect(vehicles.locator('.vehicle-preview')).toHaveCount(3);
  await vehicles.getByText('Tastatur', { exact: true }).click();
  await expect(vehicles).toContainText(
    'unter „Optionen“ im Abschnitt „Tastatur“',
  );
  await page
    .getByRole('dialog', { name: 'Handbuch', exact: true })
    .getByRole('tab', { name: 'Stand', exact: true })
    .click();
  const status = page.getByTestId('handbook-status');
  await expect(
    status.getByRole('heading', { name: 'Bewusste Grenzen', exact: true }),
  ).toBeVisible();
  await expect(status.locator('b', { hasText: 'Falkenried' })).toBeVisible();
  await expect(status).not.toContainText('**');
  await expect(status).not.toContainText('## ');
});

test('vehicle catalog dialog shows groups, details and brake cab variants', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  await ready(page);
  await page.getByRole('button', { name: 'Katalog', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Fahrzeugkatalog' });
  await expect(dialog.getByRole('tab')).toHaveText([
    'Loks · S',
    'Loks · P',
    'Loks · G',
    'Loks · T',
    'Wagen · Güter',
    'Wagen · Person',
  ]);
  await dialog.getByRole('tab', { name: 'Loks · P' }).click();
  const detail = dialog.locator('.catalog-detail');
  await dialog.getByRole('button', { name: /^P 8/ }).click();
  await expect(detail.getByRole('heading')).toHaveText('P 8');
  await expect(detail).toContainText('100 km/h');
  await dialog.getByRole('button', { name: /^P 10/ }).click();
  await expect(detail).toContainText('1922 (nach 1920)');
  await expect(detail).toContainText('nur im Katalog');
  await expect(detail).toContainText('Kaufpreis');
  await expect(detail).toContainText('je Betriebstag');
  await dialog.getByRole('tab', { name: 'Wagen · Güter' }).click();
  await dialog.getByRole('button', { name: /^Ommk/ }).click();
  await expect(detail).toContainText('9,1 m');
  await dialog.getByRole('radio', { name: 'mit Bremserhaus' }).click();
  await expect(detail).toContainText('9,8 m');
  await expect(detail).toContainText('10,8 t (Annahme)');
  await dialog.getByRole('tab', { name: 'Wagen · Person' }).click();
  await dialog.getByRole('button', { name: /^C3/ }).click();
  await expect(detail.locator('img')).toHaveAttribute('src', /c3-side/);
  await dialog.getByLabel('Bauart suchen').fill('kühl');
  await expect(dialog.locator('.catalog-list li')).toHaveCount(1);
  await expect(dialog.locator('.catalog-list')).toContainText('Wagen · Güter');
  await expect(dialog.locator('[role=tab][aria-selected=true]')).toHaveCount(0);
  await expect(detail.getByRole('heading')).toHaveText('Nm');
  await dialog.getByLabel('Bauart suchen').fill('');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});

test('main navigation leads with timetable and orders and opens options and handbook as dialogs', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  await ready(page);
  await expect(
    page
      .getByRole('navigation', { name: 'Hauptnavigation' })
      .getByRole('button'),
  ).toHaveText([
    'Fahrplan',
    'Aufträge',
    'Stellwerke',
    'Betriebe',
    'Kasse 25.000 M',
    'Fahrzeuge 7',
  ]);
  await expect(page.getByLabel('Betriebsstelle Falkenried')).toContainText(
    'Rangierbahnhof',
  );
  await expect(page.getByRole('button', { name: 'Hilfe' })).toHaveCount(0);
  await expect(page.getByLabel('Kartenwerkzeuge')).toHaveCount(0);
  await expect(page.getByText('Freies Rangieren')).toHaveCount(0);
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-journey-targets-visible', 'true');
  const options = await openOptions(page);
  await options
    .getByRole('switch', { name: 'Fahrtziel der Lok anzeigen', exact: true })
    .click();
  await expect(map).toHaveAttribute('data-journey-targets-visible', 'false');
  await options.getByRole('tab', { name: 'Tastatur', exact: true }).click();
  await expect(options.getByTestId('keyboard-settings')).toBeVisible();
  await closeOptions(page);
  await page.getByRole('button', { name: 'Handbuch', exact: true }).click();
  const handbook = page.getByRole('dialog', { name: 'Handbuch', exact: true });
  await expect(handbook).toContainText('Willkommen in Falkenried.');
  await handbook
    .getByRole('button', { name: 'Handbuch schließen', exact: true })
    .click();
  await expect(handbook).toHaveCount(0);
});

test.describe('first start', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('opens the handbook with the first steps and can be turned off', async ({
    page,
  }) => {
    await page.goto('/?fahrplan=aus');
    const handbook = page.getByRole('dialog', {
      name: 'Handbuch',
      exact: true,
    });
    await expect(handbook).toContainText('So startest du');
    await expect(handbook.locator('.help-steps')).toHaveCount(0);
    await handbook
      .getByRole('checkbox', { name: 'Handbuch beim Spielstart öffnen' })
      .uncheck();
    await handbook
      .getByRole('button', { name: 'Mit der T 3 loslegen', exact: true })
      .click();
    await expect(handbook).toHaveCount(0);
    await expect(
      page.getByRole('heading', { name: 'Tenderlok T 3', exact: true }),
    ).toBeVisible();
    await page.reload();
    await ready(page);
    await expect(handbook).toHaveCount(0);
  });
});

test('main navigation marks the current area, also after leaving the interlocking', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  await ready(page);
  const nav = page.getByRole('navigation', { name: 'Hauptnavigation' });
  const current = nav.locator('[aria-current="page"]');
  const layout = () =>
    nav
      .getByRole('button')
      .evaluateAll((items) =>
        items.map((b) => b.getBoundingClientRect().left).join(' '),
      );
  await expect(current).toHaveText(/Fahrzeuge/);
  const before = await layout();
  await nav.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await expect(current).toHaveText('Stellwerke');
  expect(await layout()).toBe(before);
  await nav.getByRole('button', { name: 'Aufträge', exact: true }).click();
  await expect(current).toHaveText('Aufträge');
  await nav.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await nav.getByRole('button', { name: 'Fahrplan', exact: true }).click();
  await expect(current).toHaveText('Fahrplan');
  await nav.getByRole('button', { name: 'Fahrzeuge 7', exact: true }).click();
  await expect(current).toHaveText(/Fahrzeuge/);
  await expect(current).toHaveCount(1);
});
