import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
async function point(page: Page, x: number, y: number) {
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute(
    'data-camera-scale',
    /^[0-9]+(?:\.[0-9]+)?$/,
  );
  await expect(map.locator('canvas')).toBeVisible();
  const box = (await map.boundingBox())!;
  const scale = Number(await map.getAttribute('data-camera-scale')),
    tx = Number(await map.getAttribute('data-camera-x')),
    ty = Number(await map.getAttribute('data-camera-y'));
  const screenX = box.x + tx + x * scale,
    screenY = box.y + ty + y * scale;
  expect(
    screenX,
    `Gleisziel ${x}/${y} muss innerhalb der Karte liegen`,
  ).toBeGreaterThan(box.x);
  expect(screenX).toBeLessThan(box.x + box.width);
  expect(screenY).toBeGreaterThan(box.y);
  expect(screenY).toBeLessThan(box.y + box.height);
  await page.mouse.click(screenX, screenY);
}
async function dispatch(page: Page, x: number, y: number) {
  const mode = page.getByLabel('Stellwerksbedienung');
  if (await mode.isEnabled()) await mode.selectOption('automatic');
  await point(page, x, y);
}
test('canvas, camera, inspector, pause, speed and IndexedDB round trip', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Tenderlok T 3' }),
  ).toBeVisible();
  await expect(page.locator('canvas')).toBeVisible();
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-camera-scale',
    /.+/,
  );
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
  await page.getByRole('button', { name: 'Spielstand speichern' }).click();
  await expect(page.getByRole('status')).toContainText('gespeichert');
  await page.reload();
  await expect(
    page.getByRole('button', { name: '1×', exact: true }),
  ).toHaveClass('active');
  await page.getByRole('button', { name: 'Spielstand laden' }).click();
  await expect(
    page.getByRole('button', { name: '4×', exact: true }),
  ).toHaveClass('active');
  await expect(
    page.getByRole('button', { name: 'Simulation fortsetzen' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Weichenübersicht' }).click();
  await expect(page.getByRole('heading', { name: 'Weiche W01' })).toBeVisible();
  await page
    .getByRole('button', { name: 'Weiche umstellen', exact: true })
    .click();
  await expect(page.locator('.switch-diagram')).toContainText(
    'Westliche Gleisharfe',
  );
  await page.getByRole('button', { name: 'Fahrzeuge 7', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Dein Fahrzeugpark 07' }),
  ).toBeVisible();
  await point(page, 560, 350);
  await expect(
    page.getByRole('heading', { name: 'Gleis 1 · Durchfahrt' }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
test('worker drives to parked wagons and couples through UI', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-camera-scale',
    /.+/,
  );
  await page.getByRole('button', { name: 'Weichenübersicht' }).click();
  await page
    .getByRole('button', { name: 'Weiche umstellen', exact: true })
    .click();
  await page
    .locator('.switch-list')
    .getByRole('button')
    .filter({ hasText: 'W02' })
    .click();
  await page
    .getByRole('button', { name: 'Weiche umstellen', exact: true })
    .click();
  await page.getByRole('button', { name: 'Fahrzeuge 7', exact: true }).click();
  await page
    .getByRole('button', { name: 'Tenderlok T 3 K.P.E.V. T 3 · 6101' })
    .click();
  await page.getByRole('button', { name: '8×', exact: true }).click();
  await page
    .locator('.vehicle-details')
    .getByRole('button', { name: 'Fahrziel setzen', exact: true })
    .click();
  await dispatch(page, 680, 338);
  await expect(page.locator('.order-status')).toContainText(
    'Halt vor belegtem Gleis',
    { timeout: 20000 },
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

test('mechanical interlocking groups show positions and enforce route locks', async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.goto('/');
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-camera-scale',
    /.+/,
  );
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Falkenried West', exact: true }),
  ).toBeVisible();
  const lever = page.getByRole('button', {
    name: 'Hebel W02 umlegen',
    exact: true,
  });
  await expect(lever).toHaveAttribute('aria-pressed', 'false');
  await lever.click();
  await expect(lever).toHaveAttribute('aria-pressed', 'true');
  const leftLever = page.getByRole('button', {
    name: 'Hebel W01 umlegen',
    exact: true,
  });
  await expect(leftLever.locator('.lever-position')).toHaveText('+');
  await expect(
    page.getByRole('img', { name: 'W01: + gerader Strang', exact: true }),
  ).toBeVisible();
  await leftLever.click();
  await expect(leftLever.locator('.lever-position')).toHaveText('−');
  await expect(
    page.getByRole('img', { name: 'W01: − Abzweig', exact: true }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Ai Anschlüsse Industrie', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Anschlüsse Industrie', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Hebel W05 umlegen' }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Signalhebel Vn umlegen', exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Signalhebel N umlegen', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Fahrstraße ab N sperren', exact: true }),
  ).toContainText('N – F');
  await page.getByRole('button', { name: 'Fahrzeuge 7', exact: true }).click();
  await page
    .getByRole('button', { name: 'Tenderlok T 3 K.P.E.V. T 3 · 6101' })
    .click();
  await page
    .locator('.vehicle-details')
    .getByRole('button', { name: 'Fahrziel setzen', exact: true })
    .click();
  await dispatch(page, 680, 338);
  await expect(page.getByTestId('reservation-status')).toContainText(
    'F-c1 festgelegt',
  );
  await expect
    .poll(async () =>
      Number.parseFloat(await page.getByTestId('acceleration').innerText()),
    )
    .toBeGreaterThan(0);
  await page
    .getByRole('button', { name: 'Simulation pausieren', exact: true })
    .click();
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await expect(lever).toBeDisabled();
  await expect(lever).toHaveAttribute('title', /Fahrstraße F-c1/);
  await page.getByRole('button', { name: 'Fahrzeuge 7', exact: true }).click();
  await page
    .getByRole('button', {
      name: 'Tenderlok T 3 K.P.E.V. T 3 · 6101',
      exact: true,
    })
    .click();
  await page.getByRole('button', { name: '8×', exact: true }).click();
  await page
    .getByRole('button', { name: 'Simulation fortsetzen', exact: true })
    .click();
  await expect(page.locator('.order-status')).toContainText(
    'Halt vor belegtem Gleis',
    { timeout: 20000 },
  );
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await expect(lever).toBeEnabled();
  await lever.click();
  await expect(lever).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: 'Fahrzeuge 7', exact: true }).click();
  await page
    .getByRole('button', { name: 'Tenderlok T 3 K.P.E.V. T 3 · 6101' })
    .click();
  await expect(page.locator('.order-status')).toContainText(
    'Halt vor belegtem Gleis',
    { timeout: 20000 },
  );
});

test('stop command brakes while retaining the route until standstill', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-camera-scale',
    /.+/,
  );
  await page.getByRole('button', { name: '8×', exact: true }).click();
  await page
    .locator('.vehicle-details')
    .getByRole('button', { name: 'Fahrziel setzen', exact: true })
    .click();
  await dispatch(page, 560, 350);
  await expect(page.getByTestId('braking-distance')).toContainText('19.2', {
    timeout: 10000,
  });
  await page.getByRole('button', { name: 'Anhalten', exact: true }).click();
  await expect(page.locator('.order-status')).toContainText('Betriebsbremsung');
  await expect(page.getByTestId('reservation-status')).toContainText(
    'F-c1 festgelegt',
  );
  await expect(page.locator('.order-status')).toContainText('Angehalten', {
    timeout: 10000,
  });
  await expect(page.getByTestId('braking-distance')).toContainText('0.0');
  await expect(page.getByTestId('reservation-status')).toContainText(
    'Keine Fahrstraße',
  );
});

test('inspect real turnout geometry, removed crossing and era rolling stock', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-camera-scale',
    /.+/,
  );
  await expect(
    page.getByRole('heading', { name: 'Tenderlok T 3' }),
  ).toBeVisible();
  await expect(page.locator('.type-pill')).toContainText('DAMPFLOKOMOTIVE');
  await expect(page.locator('.specs')).toContainText('Kohlevorrat');
  await page.getByRole('button', { name: 'Weichenübersicht' }).click();
  await expect(
    page.getByText('WEICHENGEOMETRIE', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('Herzstück ab Spitze', { exact: true }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Weiche im Detail', exact: true })
    .click();
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-camera-scale',
    '6',
  );
  await expect(
    page.getByRole('button', { name: 'Kreuzungen anzeigen' }),
  ).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('historical signal control blocks departure and follows reserved route', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByLabel('Stellwerksbedienung').selectOption('automatic');
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-camera-scale',
    /.+/,
  );
  await page.getByRole('button', { name: 'Signale anzeigen' }).click();
  await expect(
    page.getByRole('heading', { name: 'Formhauptsignal A' }),
  ).toBeVisible();
  await expect(page.locator('.historic-signal')).toContainText('7 · Halt');
  await page
    .getByRole('button', { name: 'Signal sperren', exact: true })
    .click();
  const selectLoco = async () => {
    await page
      .getByRole('button', { name: 'Fahrzeuge 7', exact: true })
      .click();
    await page
      .getByRole('button', {
        name: 'Tenderlok T 3 K.P.E.V. T 3 · 6101',
        exact: true,
      })
      .click();
  };
  await selectLoco();
  await page.getByRole('button', { name: 'Zugfahrt', exact: true }).click();
  await page
    .locator('.vehicle-details')
    .getByRole('button', { name: 'Fahrziel setzen', exact: true })
    .click();
  await dispatch(page, 560, 350);
  await expect(page.getByTestId('reservation-status')).toContainText(
    'F-c1 festgelegt',
  );
  await page.getByRole('button', { name: 'Signale anzeigen' }).click();
  await page
    .getByRole('button', { name: 'Signal freigeben', exact: true })
    .click();
  await expect(page.locator('.historic-signal')).toContainText(
    '8a · Fahrt frei',
  );
  await selectLoco();
  await page.getByRole('button', { name: 'Signale anzeigen' }).click();
  await expect(page.locator('.historic-signal')).toContainText(
    '8a · Fahrt frei',
  );
  await expect(
    page.getByRole('button', { name: 'Signal sperren', exact: true }),
  ).toBeDisabled();
  await page.getByRole('button', { name: '8×', exact: true }).click();
  await expect(page.locator('.historic-signal')).toContainText('7 · Halt', {
    timeout: 15000,
  });
});

test('set and release a route in the interlocking before departure, with shared exit', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-camera-scale',
    /.+/,
  );
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  const box = page.getByRole('region', {
    name: 'Fahrstraße sperren',
    exact: true,
  });
  await box
    .getByRole('button', { name: 'Fahrstraße ab SpW sperren', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Hebel W01 umlegen' }),
  ).toBeDisabled();
  await page
    .getByRole('button', {
      name: 'Vorbereitete Fahrstraße V-SpW auflösen',
      exact: true,
    })
    .click();
  await expect(
    page.getByRole('button', { name: 'Hebel W01 umlegen' }),
  ).toBeEnabled();
  await page
    .getByRole('button', { name: 'Signale anzeigen', exact: true })
    .click();
  await page
    .locator('.signal-panel .switch-list')
    .getByRole('button')
    .filter({ hasText: 'Gruppenausfahrt Übergabe' })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Gruppenausfahrsignal P', exact: true }),
  ).toBeVisible();
  await expect(page.locator('.signal-panel')).toContainText(
    'Übergabe I, II und III',
  );
  await expect(page.locator('.signal-preview')).toHaveAttribute(
    'data-aspect',
    'halt',
  );
});

test('shunting keeps main signal at Hp0 and fills water at the through platform', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-camera-scale',
    /.+/,
  );
  await expect(
    page.getByRole('button', { name: 'Rangierfahrt', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await page
    .locator('.vehicle-details')
    .getByRole('button', { name: 'Fahrziel setzen', exact: true })
    .click();
  await dispatch(page, 600, 350);
  await page
    .getByRole('button', { name: 'Signale anzeigen', exact: true })
    .click();
  await expect(page.locator('.signal-preview')).toHaveAttribute(
    'data-aspect',
    'halt',
  );
  await page
    .locator('.signal-panel .switch-list')
    .getByRole('button')
    .filter({ hasText: 'Westkopf · Rangieren' })
    .click();
  await expect(page.locator('.signal-preview')).toHaveAttribute(
    'data-aspect',
    'proceed',
  );
  await page.getByRole('button', { name: 'Fahrzeuge 7', exact: true }).click();
  await page
    .getByRole('button', {
      name: 'Tenderlok T 3 K.P.E.V. T 3 · 6101',
      exact: true,
    })
    .click();
  await page.getByRole('button', { name: '8×', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Zugfahrt', exact: true }),
  ).toBeDisabled();
  await expect(page.locator('.order-status')).toContainText('Ziel erreicht', {
    timeout: 25000,
  });
  await page
    .getByText('Lokdienst · Reparatur und Versorgung', { exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Bekohlen · 30 s', exact: true }),
  ).toBeDisabled();
  await page
    .getByRole('button', { name: 'Wasser fassen · 45 s', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Richtung wechseln', exact: true }),
  ).toBeDisabled();
  await expect(page.locator('.order-status')).toContainText(
    'Lokdienst abgeschlossen',
    { timeout: 10000 },
  );
  await expect(page.locator('.specs')).toContainText('4000 l');
});

test('reach the engine shed through W07 and coal the stopped locomotive', async ({
  page,
}) => {
  test.setTimeout(75000);
  await page.goto('/');
  await page.getByLabel('Stellwerksbedienung').selectOption('automatic');
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-camera-scale',
    /.+/,
  );
  await page
    .getByRole('button', { name: 'Richtung wechseln', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Weichenübersicht', exact: true })
    .click();
  await page
    .locator('.switch-list')
    .getByRole('button')
    .filter({ hasText: 'W07' })
    .click();
  await page
    .getByRole('button', { name: 'Weiche umstellen', exact: true })
    .click();
  await page.getByRole('button', { name: 'Fahrzeuge 7', exact: true }).click();
  await page
    .getByRole('button', {
      name: 'Tenderlok T 3 K.P.E.V. T 3 · 6101',
      exact: true,
    })
    .click();
  await page
    .getByText('Lokdienst · Reparatur und Versorgung', { exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Fahrziel Lokschuppen', exact: true })
    .click();
  await page.getByRole('button', { name: '8×', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Bekohlen · 30 s', exact: true }),
  ).toBeDisabled();
  await expect(page.locator('.order-status')).toContainText('Ziel erreicht', {
    timeout: 45000,
  });
  await page
    .getByRole('button', { name: 'Bekohlen · 30 s', exact: true })
    .click();
  await expect(page.locator('.order-status')).toContainText('Bekohlung');
  await expect(page.locator('.order-status')).toContainText(
    'Lokdienst abgeschlossen',
    { timeout: 10000 },
  );
  await expect(page.locator('.specs')).toContainText('1000 kg');
  await page
    .getByRole('button', { name: 'Lokstation zeigen', exact: true })
    .click();
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-camera-scale',
    '6',
  );
});

test('request G8.1 visiting freight service and wait for main signal permission', async ({
  page,
}) => {
  test.setTimeout(75000);
  await page.goto('/');
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-camera-scale',
    /.+/,
  );
  const signalN = async () => {
    await page
      .getByRole('button', { name: 'Signale anzeigen', exact: true })
      .click();
    await page
      .locator('.signal-panel .switch-list')
      .getByRole('button', { name: 'N Einfahrt Ost', exact: true })
      .click();
  };
  await page.getByLabel('Stellwerksbedienung').selectOption('automatic');
  await page.getByRole('button', { name: '8×', exact: true }).click();
  await signalN();
  await page
    .getByRole('button', { name: 'Signal sperren', exact: true })
    .click();
  await page.getByRole('button', { name: 'Übergabe', exact: true }).click();
  await page
    .getByRole('button', { name: 'Übergabezug G 8.1 anfordern', exact: true })
    .click();
  await expect(page.locator('.freight-panel')).toContainText('Signal N', {
    timeout: 35000,
  });
  await expect(
    page.getByRole('button', { name: 'Fahrzeuge 14', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Fahrzeuge 14', exact: true }).click();
  await page
    .getByRole('button', {
      name: 'Schlepptenderlok G 8.1 K.P.E.V. G 8.1 · 5159',
      exact: true,
    })
    .click();
  await expect(
    page.getByRole('status', {
      name: 'Betriebsart des Streckendienstes',
      exact: true,
    }),
  ).toHaveAttribute('data-movement-mode', 'train');
  await signalN();
  await page
    .getByRole('button', { name: 'Signal freigeben', exact: true })
    .click();
  await page.getByRole('button', { name: 'Übergabe', exact: true }).click();
  await expect(page.locator('.freight-panel')).toContainText(
    'Übergabezug fährt ein',
  );
  await page
    .getByRole('button', { name: 'G 8.1 anzeigen', exact: true })
    .click();
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-camera-scale',
    '6',
  );
  await page.getByRole('button', { name: 'Fahrzeuge 14', exact: true }).click();
  await page
    .getByRole('button', {
      name: 'Schlepptenderlok G 8.1 K.P.E.V. G 8.1 · 5159',
      exact: true,
    })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Schlepptenderlok G 8.1', exact: true }),
  ).toBeVisible();
  await expect(
    page
      .locator('.vehicle-details')
      .getByRole('button', { name: 'Fahrziel setzen', exact: true }),
  ).toBeDisabled();
  await expect(page.locator('.vehicle-details')).toContainText(
    'AUTOMATISCHER STRECKENDIENST',
  );
  await expect(
    page.getByRole('button', { name: 'Anhalten', exact: true }),
  ).toBeDisabled();
});

test('manual station operation takes G8.1 from the first signal through a set and released arrival route', async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.goto('/');
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-camera-scale',
    /.+/,
  );
  await expect(page.getByLabel('Stellwerksbedienung')).toHaveValue('manual');
  await page.getByRole('button', { name: '8×', exact: true }).click();
  await page.getByRole('button', { name: 'Übergabe', exact: true }).click();
  await page
    .getByRole('button', { name: 'Übergabezug G 8.1 anfordern', exact: true })
    .click();
  await expect(page.locator('.freight-panel')).toContainText(
    'wartet am Einfahrsignal',
    { timeout: 35000 },
  );
  await expect(page.locator('.freight-panel')).toContainText('Fahrweg');
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await page
    .getByRole('button', { name: 'Fo Falkenried Ost', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Hebel W04 umlegen', exact: true }),
  ).toHaveAttribute('aria-pressed', 'false');
  await page
    .getByRole('button', { name: 'Hebel W04 umlegen', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Hebel W09 umlegen', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Hebel W09 umlegen', exact: true }),
  ).toHaveAttribute('aria-pressed', 'false');
  const inboundRoute = page.getByRole('button', {
    name: 'Fahrstraße ab F sperren',
    exact: true,
  });
  await expect(inboundRoute).toContainText('F – Gl4');
  await expect(inboundRoute).toBeEnabled();
  await inboundRoute.click();
  await page
    .getByRole('button', { name: 'Signalhebel F umlegen', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Signalhebel SpO umlegen', exact: true }),
  ).toHaveAttribute('aria-pressed', 'false');
  await page
    .getByRole('button', { name: 'Ai Anschlüsse Industrie', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Fahrstraße ab N sperren', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Signalhebel N umlegen', exact: true })
    .click();
  await page.getByRole('button', { name: 'Übergabe', exact: true }).click();
  await expect(page.locator('.freight-panel')).toContainText(
    'Übergabezug fährt ein',
  );
  await expect(page.locator('.freight-panel')).toContainText(
    'räumt den Westkopf',
    { timeout: 35000 },
  );
});

test('automatically set points, collect open wagons and load them at the gravel works', async ({
  page,
}) => {
  test.setTimeout(180000);
  await page.goto('/');
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-camera-scale',
    /.+/,
  );
  await page.getByLabel('Stellwerksbedienung').selectOption('automatic');
  await page.getByRole('button', { name: '8×', exact: true }).click();
  await page.getByRole('button', { name: 'Aufträge', exact: true }).click();
  await expect(page.locator('.cargo-panel')).toContainText('Stückgut');
  await page.getByRole('button', { name: 'Fahrzeuge 7', exact: true }).click();
  await page
    .getByRole('button', {
      name: 'Tenderlok T 3 K.P.E.V. T 3 · 6101',
      exact: true,
    })
    .click();
  const setGoal = () =>
    page
      .locator('.vehicle-details')
      .getByRole('button', { name: 'Fahrziel setzen', exact: true })
      .click();
  await setGoal();
  await dispatch(page, 680, 338);
  await expect(page.locator('.order-status')).toContainText(
    'Halt vor belegtem Gleis',
    { timeout: 25000 },
  );
  await page.getByRole('button', { name: 'Ankuppeln', exact: true }).click();
  await expect(page.locator('.consist-heading')).toContainText('4 Fzg.');
  await page
    .getByRole('button', { name: 'Richtung wechseln', exact: true })
    .click();
  await setGoal();
  await dispatch(page, 150, 350);
  await expect(page.locator('.order-status')).toContainText('Ziel erreicht', {
    timeout: 25000,
  });
  await page
    .getByRole('button', { name: 'Richtung wechseln', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Karte einpassen', exact: true })
    .click();
  await setGoal();
  await dispatch(page, 1760, 540);
  await expect(page.locator('.order-status')).toContainText('Ziel erreicht', {
    timeout: 75000,
  });
  await page
    .locator('.vehicle-details')
    .getByRole('button', { name: 'Ladearbeiten starten', exact: true })
    .click();
  await expect(page.locator('.cargo-details')).toContainText('Ladearbeiten');
  await expect(
    page.getByRole('button', { name: 'Richtung wechseln', exact: true }),
  ).toBeDisabled();
  await expect(page.locator('.cargo-details')).toContainText('Abholbereit', {
    timeout: 20000,
  });
  await expect(page.locator('.cargo-details')).toContainText('15.0 / 15 t');
  await page
    .getByRole('button', { name: 'Spielstand speichern', exact: true })
    .click();
  await expect(page.getByRole('status')).toContainText('gespeichert');
});

test('shunting locomotive approaches a closed ground signal and continues to its stored goal', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Fahrzeuge 7', exact: true }).click();
  await page
    .getByRole('button', {
      name: 'Tenderlok T 3 K.P.E.V. T 3 · 6101',
      exact: true,
    })
    .click();
  await page.getByRole('button', { name: '8×', exact: true }).click();
  await page
    .locator('.vehicle-details')
    .getByRole('button', { name: 'Fahrziel setzen', exact: true })
    .click();
  await point(page, 600, 350);
  await expect(page.locator('.order-status')).toContainText(
    'Wartet vor Signal SpW',
  );
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await expect(
    page
      .getByRole('region', { name: 'Fahrstraße sperren', exact: true })
      .getByRole('combobox'),
  ).toHaveCount(0);
  await expect(
    page
      .getByRole('region', { name: 'Fahrstraße sperren', exact: true })
      .getByRole('spinbutton'),
  ).toHaveCount(0);
  await page
    .getByRole('region', { name: 'Fahrstraße sperren', exact: true })
    .getByRole('button', { name: 'Fahrstraße ab SpW sperren', exact: true })
    .click();
  await expect(page.getByTestId('prepared-route')).toContainText('SpW – Gl1');

  await page.getByRole('button', { name: 'Signale anzeigen' }).click();
  await page
    .locator('.signal-panel .switch-list')
    .getByRole('button')
    .filter({ hasText: 'SpW' })
    .click();
  await page
    .getByRole('button', { name: 'Signal freigeben', exact: true })
    .click();
  await page.getByRole('button', { name: 'Fahrzeuge 7', exact: true }).click();
  await page
    .getByRole('button', {
      name: 'Tenderlok T 3 K.P.E.V. T 3 · 6101',
      exact: true,
    })
    .click();
  await expect(page.locator('.order-status')).toContainText('Ziel erreicht', {
    timeout: 20000,
  });
});

test('configure recurring passenger service, inspect T11 and save its timetable', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Übergabe', exact: true }).click();
  await page.getByRole('tab', { name: 'Personenverkehr', exact: true }).click();
  await page
    .getByRole('button', { name: 'Personenzug T 11 einsetzen', exact: true })
    .click();
  await expect(page.getByLabel('Personenzugtakt')).toHaveValue('900');
  await page.getByLabel('Personenzugtakt').selectOption('600');
  await page.getByRole('button', { name: 'Fahrzeuge 11', exact: true }).click();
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
  await page
    .getByRole('button', { name: 'Spielstand speichern', exact: true })
    .click();
  await expect(page.locator('.toast')).toContainText('gespeichert');
  await page
    .getByRole('button', { name: 'Spielstand laden', exact: true })
    .click();
  await expect(page.locator('.toast')).toContainText('geladen');
  await page.getByRole('button', { name: 'Übergabe', exact: true }).click();
  await page.getByRole('tab', { name: 'Personenverkehr', exact: true }).click();
  await expect(page.getByLabel('Personenzugtakt')).toHaveValue('600');
});

test('prepare an infrastructure route without an order, save it and hand it to a later locomotive trip', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  const box = page.getByRole('region', {
    name: 'Fahrstraße sperren',
    exact: true,
  });
  await expect(box).toBeVisible();
  await expect(page.getByTestId('detected-route-SpW')).toContainText(
    'SpW – Gl1',
  );
  await box
    .getByRole('button', { name: 'Fahrstraße ab SpW sperren', exact: true })
    .click();
  await expect(page.getByTestId('prepared-route')).toContainText('SpW – Gl1');
  await expect(
    page.getByRole('button', { name: 'Hebel W01 umlegen', exact: true }),
  ).toBeDisabled();
  await page
    .getByRole('button', { name: 'Spielstand speichern', exact: true })
    .click();
  await expect(page.locator('.toast')).toContainText('gespeichert');
  await page
    .getByRole('button', {
      name: 'Vorbereitete Fahrstraße V-SpW auflösen',
      exact: true,
    })
    .click();
  await expect(
    page.getByRole('button', { name: 'Hebel W01 umlegen', exact: true }),
  ).toBeEnabled();
  await page
    .getByRole('button', { name: 'Spielstand laden', exact: true })
    .click();
  await expect(page.locator('.toast')).toContainText('geladen');
  await expect(page.getByTestId('prepared-route')).toContainText('SpW – Gl1');
  await page
    .getByRole('button', { name: 'Signalhebel SpW umlegen', exact: true })
    .click();
  await page.getByRole('button', { name: 'Fahrzeuge 7', exact: true }).click();
  await page
    .getByRole('button', {
      name: 'Tenderlok T 3 K.P.E.V. T 3 · 6101',
      exact: true,
    })
    .click();
  await expect(page.locator('.order-status')).toContainText('Bereit');
  await page
    .locator('.vehicle-details')
    .getByRole('button', { name: 'Fahrziel setzen', exact: true })
    .click();
  await point(page, 550, 350);
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await expect(page.getByTestId('prepared-route')).toContainText('BEFAHREN');
  await expect(
    page.getByRole('button', { name: 'Fahrt F-c1 starten', exact: true }),
  ).toHaveCount(0);
  await expect(page.locator('.interlocking-routes')).toContainText('Gl1');
});

test('inspect platform exits and both group exits before the main track junctions', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('button', { name: 'Signale anzeigen', exact: true })
    .click();
  const list = page.locator('.signal-panel .switch-list');
  for (const [name, id] of [
    ['Bahnsteiggleis · Ausfahrt Ost', 'P1'],
    ['Bahnsteiggleis · Ausfahrt West', 'Q1'],
  ] as const) {
    await list.getByRole('button').filter({ hasText: name }).click();
    await expect(
      page.getByRole('heading', { name: `Formhauptsignal ${id}`, exact: true }),
    ).toBeVisible();
    await page
      .getByRole('button', { name: 'Signal im Detail', exact: true })
      .click();
    await expect(page.getByTestId('world-map')).toHaveAttribute(
      'data-camera-scale',
      '6',
    );
  }
  await list
    .getByRole('button')
    .filter({ hasText: 'Gruppenausfahrt Übergabe' })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Gruppenausfahrsignal P', exact: true }),
  ).toBeVisible();
  await expect(page.locator('.signal-panel')).toContainText('nach Osten');
  await list
    .getByRole('button')
    .filter({ hasText: 'Gruppenausfahrt West' })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Gruppenausfahrsignal Q', exact: true }),
  ).toBeVisible();
  await expect(page.locator('.signal-panel')).toContainText('nach Westen');
});

test('horizontal lever bank places compact detected route switches beside point and signal levers', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  const point = page.getByRole('button', {
    name: 'Hebel W01 umlegen',
    exact: true,
  });
  const signal = page.getByRole('button', {
    name: 'Signalhebel SpW umlegen',
    exact: true,
  });
  const route = page.getByRole('button', {
    name: 'Fahrstraße ab SpW sperren',
    exact: true,
  });
  await expect(route).toContainText('SpW – Gl1');
  await expect(signal).toBeDisabled();
  const p = (await point.boundingBox())!,
    s = (await signal.boundingBox())!,
    r = (await route.boundingBox())!;
  expect(Math.abs(p.y - s.y)).toBeLessThan(8);
  expect(r.y).toBeGreaterThanOrEqual(p.y - 8);
  expect(r.y + r.height).toBeLessThanOrEqual(p.y + p.height + 8);
  expect(p.x).toBeLessThan(s.x);
  expect(s.x).toBeLessThan(r.x);
  await point.click();
  await expect(route).toContainText('SpW – Gl3');
  await route.click();
  await expect(signal).toBeEnabled();
  await expect(page.getByTestId('prepared-route')).toContainText('SpW – Gl3');
  await signal.click();
  await expect(signal).toHaveAttribute('aria-pressed', 'true');
  await page
    .getByRole('button', { name: 'Stellwerkleiste schließen', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Tenderlok T 3', exact: true }),
  ).toBeVisible();
});

test('locking A to track 4 enables its preceding ground signal SpW', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await page
    .getByRole('button', { name: 'Hebel W01 umlegen', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Hebel W08 umlegen', exact: true })
    .click();
  const route = page.getByRole('button', {
    name: 'Fahrstraße ab A sperren',
    exact: true,
  });
  const ground = page.getByRole('button', {
    name: 'Signalhebel SpW umlegen',
    exact: true,
  });
  const main = page.getByRole('button', {
    name: 'Signalhebel A umlegen',
    exact: true,
  });
  await expect(route).toContainText('A – Gl4');
  await expect(ground).toBeDisabled();
  await route.click();
  await expect(ground).toBeEnabled();
  await expect(ground).toHaveAttribute('aria-pressed', 'false');
  await expect(main).toHaveAttribute('aria-pressed', 'false');
  await ground.click();
  await expect(ground).toHaveAttribute('aria-pressed', 'true');
  await expect(main).toHaveAttribute('aria-pressed', 'false');
  await expect(
    page.getByRole('button', { name: 'Signalhebel Sp3w umlegen', exact: true }),
  ).toBeDisabled();
  await main.click();
  await expect(main).toHaveAttribute('aria-pressed', 'true');
});

test('interlocking preserves the camera and lever hover identifies the field equipment', async ({
  page,
}) => {
  await page.goto('/');
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-camera-scale', /.+/);
  await page.getByRole('button', { name: 'Vergrößern', exact: true }).click();
  const camera = await map.evaluate((el) => [
    el.dataset.cameraScale,
    el.dataset.cameraX,
    el.dataset.cameraY,
  ]);
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await expect
    .poll(() =>
      map.evaluate((el) => [
        el.dataset.cameraScale,
        el.dataset.cameraX,
        el.dataset.cameraY,
      ]),
    )
    .toEqual(camera);
  await page
    .getByRole('button', { name: 'Hebel W01 umlegen', exact: true })
    .hover();
  await expect(map).toHaveAttribute('data-hovered-lever', 'switch:W01');
  await page
    .getByRole('button', { name: 'Signalhebel SpW umlegen', exact: true })
    .hover();
  await expect(map).toHaveAttribute('data-hovered-lever', 'signal:SpW');
  await page
    .getByRole('button', { name: 'Fo Falkenried Ost', exact: true })
    .click();
  await expect(map).toHaveAttribute('data-hovered-lever', '');
  await expect
    .poll(() =>
      map.evaluate((el) => [
        el.dataset.cameraScale,
        el.dataset.cameraX,
        el.dataset.cameraY,
      ]),
    )
    .toEqual(camera);
  await page
    .getByRole('button', { name: 'Signalhebel F umlegen', exact: true })
    .hover();
  await expect(map).toHaveAttribute('data-hovered-lever', 'signal:F');
  await page
    .getByRole('button', { name: 'Stellwerkleiste schließen', exact: true })
    .click();
  await expect(map).toHaveAttribute('data-hovered-lever', '');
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

test('map toggle switches hide overlays without releasing routes or changing the camera', async ({
  page,
}) => {
  await page.goto('/');
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-camera-scale', /.+/);
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await page
    .getByRole('button', { name: 'Fahrstraße ab SpW sperren', exact: true })
    .click();
  const camera = await map.evaluate((el) => [
    el.dataset.cameraScale,
    el.dataset.cameraX,
    el.dataset.cameraY,
  ]);
  await page
    .getByRole('button', { name: 'Ansichtsoptionen', exact: true })
    .click();
  for (const [name, attribute] of [
    ['Fahrstraßen bei Hover hervorheben', 'data-routes-highlighted'],
    ['Signale und Weichen bei Hover hervorheben', 'data-signals-highlighted'],
    ['Gleisnamen anzeigen', 'data-track-names-visible'],
  ]) {
    const toggle = page.getByRole('switch', { name, exact: true });
    await expect(toggle).toBeChecked();
    await toggle.click();
    await expect(toggle).not.toBeChecked();
    await expect(map).toHaveAttribute(attribute, 'false');
    if (name === 'Gleisnamen anzeigen')
      await expect(page.locator('.track-nameplates')).toBeHidden();
    await expect(page.getByTestId('prepared-route')).toContainText('SpW – Gl1');
    await toggle.click();
    await expect(toggle).toBeChecked();
    await expect(map).toHaveAttribute(attribute, 'true');
    if (name === 'Gleisnamen anzeigen')
      await expect(page.locator('.track-nameplates')).toBeVisible();
  }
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
    .getByRole('button', { name: 'Ansichtsoptionen schließen', exact: true })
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
test('shunting T3 automatically adopts an A route after SpW clears while A stays at Hp0', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: '8×', exact: true }).click();
  await page
    .locator('.vehicle-details')
    .getByRole('button', { name: 'Fahrziel setzen', exact: true })
    .click();
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await page
    .getByRole('button', { name: 'Hebel W01 umlegen', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Hebel W08 umlegen', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Stellwerkleiste schließen', exact: true })
    .click();
  await page
    .locator('.vehicle-details')
    .getByRole('button', { name: 'Fahrziel setzen', exact: true })
    .click();
  await point(page, 608, 300);
  await expect(page.locator('.order-status')).toContainText(
    'Wartet vor Signal SpW',
  );
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await page
    .getByRole('button', { name: 'Fahrstraße ab A sperren', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Signalhebel SpW umlegen', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Signalhebel A umlegen', exact: true }),
  ).toHaveAttribute('aria-pressed', 'false');
  await page
    .getByRole('button', { name: 'Stellwerkleiste schließen', exact: true })
    .click();
  await expect(page.locator('.order-status')).toContainText('Ziel erreicht', {
    timeout: 20000,
  });
});

test('all route switches remain visible while only the currently aligned route can be locked', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  const routes = page.getByRole('region', {
    name: 'Fahrstraße sperren',
    exact: true,
  });
  for (const label of ['A – Gl1', 'A – Gl2', 'A – Gl3', 'A – Gl4'])
    await expect(
      routes.getByRole('button').filter({ hasText: label }),
    ).toHaveCount(1);
  const count = await routes.getByRole('button').count();
  await expect(
    routes.getByRole('button').filter({ hasText: 'A – Gl4' }),
  ).toBeDisabled();
  await page
    .getByRole('button', { name: 'Hebel W01 umlegen', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Hebel W08 umlegen', exact: true })
    .click();
  await expect(routes.getByRole('button')).toHaveCount(count);
  await expect(
    routes.getByRole('button').filter({ hasText: 'A – Gl1' }),
  ).toBeDisabled();
  const aligned = page.getByRole('button', {
    name: 'Fahrstraße ab A sperren',
    exact: true,
  });
  await expect(aligned).toContainText('A – Gl4');
  await aligned.click();
  await expect(page.getByTestId('prepared-route')).toContainText('A – Gl4');
  await expect(routes.getByRole('button')).toHaveCount(count);
  await page
    .getByRole('button', {
      name: 'Vorbereitete Fahrstraße V-A auflösen',
      exact: true,
    })
    .click();
  await expect(routes.getByRole('button')).toHaveCount(count);
});

test('options popup controls interlocking mode and hover-only equipment and route markers', async ({
  page,
}) => {
  await page.goto('/');
  const map = page.getByTestId('world-map');
  await page
    .getByRole('button', { name: 'Ansichtsoptionen', exact: true })
    .click();
  const popup = page.getByRole('dialog', {
    name: 'Ansicht & Stellwerk',
    exact: true,
  });
  await expect(popup).toBeVisible();
  const mode = page.getByLabel('Stellwerksbedienung im Optionenfenster', {
    exact: true,
  });
  await mode.selectOption('automatic');
  await expect(
    page.getByLabel('Stellwerksbedienung', { exact: true }),
  ).toHaveValue('automatic');
  await mode.selectOption('manual');
  await popup.press('Escape');
  await expect(popup).toHaveCount(0);
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  const route = page.getByRole('button', {
    name: 'Fahrstraße ab A sperren',
    exact: true,
  });
  await route.hover();
  await expect(map).toHaveAttribute('data-hovered-route', /^A:/);
  await page
    .getByRole('button', { name: 'Hebel W01 umlegen', exact: true })
    .hover();
  await expect(map).toHaveAttribute('data-hovered-route', '');
  await expect(map).toHaveAttribute('data-hovered-lever', 'switch:W01');
  await page
    .getByRole('button', { name: 'Ansichtsoptionen', exact: true })
    .click();
  await page
    .getByRole('switch', {
      name: 'Signale und Weichen bei Hover hervorheben',
      exact: true,
    })
    .click();
  await expect(map).toHaveAttribute('data-signals-highlighted', 'false');
  await page
    .getByRole('button', { name: 'Ansichtsoptionen schließen', exact: true })
    .click();
  const buttons = page
    .getByRole('region', { name: 'Fahrstraße sperren', exact: true })
    .getByRole('button');
  const first = await buttons.nth(0).boundingBox(),
    second = await buttons.nth(1).boundingBox();
  expect(first!.width).toBeLessThan(75);
  expect(Math.abs(first!.x - second!.x)).toBeLessThan(2);
  expect(second!.y).toBeGreaterThan(first!.y + 40);
});

test('Ai operates the industry entry ground signal SpI and protects W05', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await page
    .getByRole('button', { name: 'Ai Anschlüsse Industrie', exact: true })
    .click();
  const lever = page.getByRole('button', {
    name: 'Signalhebel SpI umlegen',
    exact: true,
  });
  await expect(lever).toBeDisabled();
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
  await lever.click();
  await expect(lever).toHaveAttribute('aria-pressed', 'true');
  await expect(
    page.getByRole('button', { name: 'Hebel W05 umlegen', exact: true }),
  ).toBeDisabled();
  await page
    .getByRole('button', {
      name: 'Vorbereitete Fahrstraße V-SpI auflösen',
      exact: true,
    })
    .click();
  await expect(lever).toBeDisabled();
});

test('selection frame option hides vehicle and interlocking frames while keeping selection and camera', async ({
  page,
}) => {
  await page.goto('/');
  const map = page.getByTestId('world-map');
  await expect(map).toHaveAttribute('data-selection-frame-count', '1');
  await page
    .getByRole('button', { name: 'Simulation pausieren', exact: true })
    .click();
  const camera = await map.getAttribute('data-camera-scale');
  const toggle = async () => {
    await page
      .getByRole('button', { name: 'Ansichtsoptionen', exact: true })
      .click();
    await page
      .getByRole('switch', { name: 'Auswahlrahmen anzeigen', exact: true })
      .click();
    await page
      .getByRole('button', { name: 'Ansichtsoptionen schließen', exact: true })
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
  await page.getByRole('button', { name: /Wagen 01 Om/ }).click();
  await expect(map).toHaveAttribute('data-selection-frame-count', '0');
  await toggle();
  await expect(map).toHaveAttribute('data-selection-frame-count', '1');
  await expect(map).toHaveAttribute('data-camera-scale', camera!);
});

test('interlocking levers and route switches keep their full height while a train runs (#17)', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-camera-scale',
    /.+/,
  );
  const heights = () =>
    page.evaluate(() => {
      const of = (selector: string) =>
        [...document.querySelectorAll(selector)].map((e) =>
          Math.round(e.getBoundingClientRect().height),
        );
      return {
        strip: of('.interlocking-strip'),
        header: of('.interlocking-dock-header'),
        levers: of('.interlocking-strip .mechanical-lever'),
        routes: of('.interlocking-strip .route-switch'),
      };
    });
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await expect(
    page.locator('.interlocking-strip .route-switch').first(),
  ).toBeVisible();
  const rest = await heights();
  expect(rest.levers.length).toBeGreaterThan(0);
  expect(rest.routes.length).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Fahrzeuge 7', exact: true }).click();
  await page
    .getByRole('button', { name: 'Tenderlok T 3 K.P.E.V. T 3 · 6101' })
    .click();
  await page
    .locator('.vehicle-details')
    .getByRole('button', { name: 'Fahrziel setzen', exact: true })
    .click();
  await dispatch(page, 680, 338);
  await expect
    .poll(async () =>
      Number.parseFloat(await page.getByTestId('acceleration').innerText()),
    )
    .toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  const status = page.getByRole('button', {
    name: 'Fahrstraße F-c1 auflösen',
    exact: true,
  });
  await expect(status).toBeVisible();
  for (let i = 0; i < 3; i++) {
    expect(await heights()).toEqual(rest);
    await page.waitForTimeout(400);
  }
  await page
    .getByRole('button', { name: 'Simulation pausieren', exact: true })
    .click();
  expect(await heights()).toEqual(rest);
  await expect(status).toBeVisible();
});

test('interlocking shows track occupancy lamps with occupants and highlights the hovered block (#1)', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-camera-scale',
    /.+/,
  );
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  const lamps = page.getByTestId('track-detection');
  await expect(lamps).toBeVisible();
  const g2 = lamps.locator('.track-lamp', { hasText: 'Gl2' });
  await expect(g2).toHaveAttribute('data-state', 'occupied');
  await expect(g2).toHaveAttribute('title', /Belegt durch Om 41201/);
  await expect(
    lamps.locator('.track-lamp', { hasText: 'Gl1' }),
  ).toHaveAttribute('data-state', 'free');
  await g2.hover();
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-hovered-block',
    /block-g2/,
  );
  await expect(
    page
      .getByRole('region', { name: 'Fahrstraße sperren', exact: true })
      .getByRole('button')
      .filter({ hasText: 'A – Gl2' }),
  ).toHaveAttribute('title', /W01 − .*umlegen|W01 −, W02 − umlegen/);
  await page.screenshot({
    path: test.info().outputPath('track-detection.png'),
  });
});

test('line block field in Bw shows permission and requests it from Westhafen (#2)', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await page.getByRole('button', { name: /^Bw / }).click();
  const field = page.getByTestId('line-block-west');
  await expect(field).toHaveAttribute('data-state', 'free');
  await expect(field).toHaveAttribute('data-direction', 'inbound');
  await field
    .getByRole('button', {
      name: 'Erlaubnis für Ausfahrt nach Westhafen anfragen',
      exact: true,
    })
    .click();
  await expect(field).toHaveAttribute('data-direction', 'outbound');
  await expect(field).toHaveAttribute('title', /Ausfahrt nach Westhafen/);
});

test('block post Bk runs as automatic block and can be operated by hand (#13)', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await page.getByRole('button', { name: /^Bk / }).click();
  const post = page.getByTestId('block-post-Bk');
  await expect(post.getByTestId('block-signal-Bk1')).toHaveAttribute(
    'data-aspect',
    'proceed',
  );
  await expect(post.getByTestId('block-signal-Bk2')).toHaveAttribute(
    'data-aspect',
    'halt',
  );
  const lever = page.getByRole('button', {
    name: 'Signalhebel Bk1 umlegen',
    exact: true,
  });
  await expect(lever).toBeDisabled();
  await expect(lever).toContainText('SELBST');
  await post
    .getByRole('button', { name: 'Selbstblock Bk ausschalten' })
    .click();
  await expect(post).toContainText('VON HAND');
  await expect(post.getByTestId('block-signal-Bk1')).toHaveAttribute(
    'data-aspect',
    'halt',
  );
  await lever.click();
  await expect(post.getByTestId('block-signal-Bk1')).toHaveAttribute(
    'data-aspect',
    'proceed',
  );
  await post
    .getByRole('button', { name: 'Selbstblock Bk einschalten' })
    .click();
  await expect(lever).toBeDisabled();
});

test('in-game handbook explains the interlocking with real graphics', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('button', { name: 'Handbuch', exact: true })
    .first()
    .click();
  await page
    .getByRole('button', { name: 'Stellwerk', exact: true })
    .last()
    .click();
  const chapter = page.getByTestId('handbook-interlocking');
  await expect(chapter).toBeVisible();
  await chapter.getByText('Signalbilder', { exact: true }).click();
  await expect(
    chapter.getByRole('img', { name: 'Hp 2 · Langsamfahrt (Abzweig)' }),
  ).toBeVisible();
  await chapter.getByText('Fahrstraßenschalter', { exact: true }).click();
  await expect(chapter.locator('.hb-route-state')).toHaveCount(9);
  await chapter.getByText('Typische Meldungen', { exact: true }).click();
  await expect(
    chapter.getByRole('link', { name: 'Stellwerksanleitung' }),
  ).toHaveAttribute('href', /docs\/STELLWERK\.md$/);
});

test('in-game handbook explains vehicle control and points to the keyboard chapter', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('button', { name: 'Handbuch', exact: true })
    .first()
    .click();
  await page
    .getByRole('button', { name: 'Fahrzeuge', exact: true })
    .last()
    .click();
  const chapter = page.getByTestId('handbook-vehicles');
  await expect(
    chapter.getByText('„Fahrziel setzen“ und auf das Zielgleis klicken.'),
  ).toBeVisible();
  await expect(chapter.locator('.vehicle-preview')).toHaveCount(3);
  await chapter.getByText('Tastatur', { exact: true }).click();
  await expect(chapter).toContainText('Kapitel „Tastatur“');
});
