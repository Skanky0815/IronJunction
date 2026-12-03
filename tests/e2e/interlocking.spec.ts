import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import {
  dispatch,
  loadSaved,
  saveCurrent,
  openSignalA,
  point,
  ready,
  selectVehicle,
  setInterlockingMode,
  T3,
} from './helpers';

async function openInterlocking(page: Page) {
  await page.goto('/?fahrplan=aus');
  await ready(page);
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
}

function routeRegion(page: Page) {
  return page.getByRole('region', { name: 'Fahrstraße sperren', exact: true });
}

function cameraOf(page: Page) {
  return page
    .getByTestId('world-map')
    .evaluate((el) => [
      el.dataset.cameraScale,
      el.dataset.cameraX,
      el.dataset.cameraY,
    ]);
}

test('mechanical interlocking groups show positions and enforce route locks', async ({
  page,
}) => {
  await openInterlocking(page);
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
  await lever.click();
  await expect(lever).toHaveAttribute('aria-pressed', 'false');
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
    .getByRole('button', { name: 'Fahrstraße ab A/SpW sperren', exact: true })
    .click();
  await expect(page.getByTestId('prepared-route')).toContainText('A/SpW – Gl3');
  await expect(lever).toBeDisabled();
  await expect(lever).toHaveAttribute('title', /Fahrstraße V-A/);
  await page
    .getByRole('button', {
      name: 'Vorbereitete Fahrstraße V-A auflösen',
      exact: true,
    })
    .click();
  await expect(lever).toBeEnabled();
  await lever.click();
  await expect(lever).toHaveAttribute('aria-pressed', 'true');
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
});

test('Ai operates the industry entry ground signal SpI and protects W05', async ({
  page,
}) => {
  await openInterlocking(page);
  await page
    .getByRole('button', { name: 'Ai Anschlüsse Industrie', exact: true })
    .click();
  const lever = page.getByRole('button', {
    name: 'Signalhebel SpI umlegen',
    exact: true,
  });
  const w05 = page.getByRole('button', {
    name: 'Hebel W05 umlegen',
    exact: true,
  });
  await expect(lever).toBeDisabled();
  await w05.click();
  await expect(w05).toHaveAttribute('aria-pressed', 'true');
  await page
    .getByRole('button', { name: 'Fahrstraße ab SpI sperren', exact: true })
    .click();
  await expect(page.getByTestId('prepared-route')).toContainText('SpI – Säge');
  await lever.click();
  await expect(lever).toHaveAttribute('aria-pressed', 'true');
  await expect(w05).toBeDisabled();
  await page
    .getByRole('button', {
      name: 'Vorbereitete Fahrstraße V-SpI auflösen',
      exact: true,
    })
    .click();
  await expect(lever).toBeDisabled();
});

test('historical signal control blocks departure and follows reserved route', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  await ready(page);
  await setInterlockingMode(page, 'automatic');
  await openSignalA(page);
  await expect(
    page.getByRole('heading', { name: 'Formhauptsignal A' }),
  ).toBeVisible();
  await expect(page.locator('.historic-signal')).toContainText('7 · Halt');
  await page
    .getByRole('button', { name: 'Signal sperren', exact: true })
    .click();
  await selectVehicle(page, T3);
  await page.getByRole('button', { name: 'Zugfahrt', exact: true }).click();
  await page
    .locator('.vehicle-details')
    .getByRole('button', { name: 'Fahrziel setzen', exact: true })
    .click();
  await dispatch(page, 560, 350);
  await expect(page.getByTestId('reservation-status')).toContainText(
    'F-c1 festgelegt',
  );
  await openSignalA(page);
  await page
    .getByRole('button', { name: 'Signal freigeben', exact: true })
    .click();
  await expect(page.locator('.historic-signal')).toContainText(
    '8a · Fahrt frei',
  );
  await page
    .getByRole('button', { name: 'Simulation pausieren', exact: true })
    .click();
  await selectVehicle(page, T3);
  await openSignalA(page);
  await expect(page.locator('.historic-signal')).toContainText(
    '8a · Fahrt frei',
  );
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-main-signals',
    /A:semaphore:2:mirrored:proceed:settled/,
  );
  await expect(
    page.getByRole('button', { name: 'Signal sperren', exact: true }),
  ).toBeDisabled();
});

test('set and release a route before departure and inspect platform and group exits', async ({
  page,
}) => {
  await openInterlocking(page);
  await routeRegion(page)
    .getByRole('button', { name: 'Fahrstraße ab A/SpW sperren', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Hebel W01 umlegen' }),
  ).toBeDisabled();
  await page
    .getByRole('button', {
      name: 'Vorbereitete Fahrstraße V-A auflösen',
      exact: true,
    })
    .click();
  await expect(
    page.getByRole('button', { name: 'Hebel W01 umlegen' }),
  ).toBeEnabled();
  await openSignalA(page);
  const list = page.locator('.signal-panel .switch-list');
  await list
    .getByRole('button')
    .filter({ hasText: 'Gruppenausfahrt Übergabe' })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Gruppenausfahrsignal P', exact: true }),
  ).toBeVisible();
  await expect(page.locator('.signal-panel')).toContainText(
    'Übergabe I, II und III',
  );
  await expect(page.locator('.signal-panel')).toContainText('nach Osten');
  await expect(page.locator('.signal-preview')).toHaveAttribute(
    'data-aspect',
    'halt',
  );
  await list
    .getByRole('button')
    .filter({ hasText: 'Gruppenausfahrt West' })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Gruppenausfahrsignal Q', exact: true }),
  ).toBeVisible();
  await expect(page.locator('.signal-panel')).toContainText('nach Westen');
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
});

test('prepare an infrastructure route without an order, save it and hand it to a later locomotive trip', async ({
  page,
}) => {
  await openInterlocking(page);
  const box = routeRegion(page);
  await expect(box).toBeVisible();
  await expect(page.getByTestId('detected-route-A')).toContainText(
    'A/SpW – Gl1',
  );
  await box
    .getByRole('button', { name: 'Fahrstraße ab A/SpW sperren', exact: true })
    .click();
  await expect(page.getByTestId('prepared-route')).toContainText('A/SpW – Gl1');
  const w01 = page.getByRole('button', {
    name: 'Hebel W01 umlegen',
    exact: true,
  });
  await expect(w01).toBeDisabled();
  await saveCurrent(page);
  await page
    .getByRole('button', {
      name: 'Vorbereitete Fahrstraße V-A auflösen',
      exact: true,
    })
    .click();
  await expect(w01).toBeEnabled();
  await loadSaved(page);
  await expect(page.getByTestId('prepared-route')).toContainText('A/SpW – Gl1');
  await page
    .getByRole('button', { name: 'Signalhebel SpW umlegen', exact: true })
    .click();
  await selectVehicle(page, T3);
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

test('horizontal lever bank lists all detected route switches beside point and signal levers', async ({
  page,
}) => {
  await openInterlocking(page);
  await expect(
    page
      .getByRole('navigation', { name: 'Örtliche Stellwerke' })
      .getByRole('button'),
  ).toHaveText(['Bkw', 'Bw', 'Fw', 'Fo', 'Ai', 'Bk']);
  const tabs = page.getByRole('navigation', { name: 'Örtliche Stellwerke' });
  await expect(
    tabs.getByRole('button', { name: 'Bk Blockstelle Lindenau', exact: true }),
  ).toHaveAttribute('data-automatic', 'true');
  await expect(
    tabs.getByRole('button', { name: 'Fw Falkenried West', exact: true }),
  ).toHaveAttribute('data-automatic', 'false');
  await expect(
    page.locator('.building-nameplates [data-interlocking-id="Bkw"]'),
  ).toHaveAttribute('data-automatic', 'true');
  const routes = routeRegion(page);
  await expect(routes.getByRole('combobox')).toHaveCount(0);
  await expect(routes.getByRole('spinbutton')).toHaveCount(0);
  const w01 = page.getByRole('button', {
    name: 'Hebel W01 umlegen',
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
  const spw = page.getByRole('button', {
    name: 'Fahrstraße ab A/SpW sperren',
    exact: true,
  });
  const a = page.getByRole('button', {
    name: 'Fahrstraße ab A/SpW sperren',
    exact: true,
  });
  await expect(spw).toContainText('A/SpW – Gl1');
  await expect(ground).toBeDisabled();
  const p = (await w01.boundingBox())!,
    s = (await ground.boundingBox())!,
    r = (await spw.boundingBox())!;
  expect(Math.abs(p.y - s.y)).toBeLessThan(8);
  expect(r.y).toBeGreaterThanOrEqual(p.y - 8);
  expect(r.y + r.height).toBeLessThanOrEqual(p.y + p.height + 8);
  expect(p.x).toBeLessThan(s.x);
  expect(s.x).toBeLessThan(r.x);
  for (const label of [
    'A/SpW – Gl1',
    'A/SpW – Gl2',
    'A/SpW – Gl3',
    'A/SpW – Gl4',
  ])
    await expect(
      routes.getByRole('button').filter({ hasText: label }),
    ).toHaveCount(1);
  const count = await routes.getByRole('button').count();
  await expect(
    routes.getByRole('button').filter({ hasText: 'A/SpW – Gl4' }),
  ).toBeDisabled();
  await w01.click();
  await expect(spw).toContainText('A/SpW – Gl3');
  await spw.click();
  await expect(ground).toBeEnabled();
  await expect(page.getByTestId('prepared-route')).toContainText('A/SpW – Gl3');
  await ground.click();
  await expect(ground).toHaveAttribute('aria-pressed', 'true');
  await ground.click();
  await expect(ground).toHaveAttribute('aria-pressed', 'false');
  await page
    .getByRole('button', {
      name: 'Vorbereitete Fahrstraße V-A auflösen',
      exact: true,
    })
    .click();
  await expect(ground).toBeDisabled();
  await page
    .getByRole('button', { name: 'Hebel W08 umlegen', exact: true })
    .click();
  await expect(routes.getByRole('button')).toHaveCount(count);
  await expect(
    routes.getByRole('button').filter({ hasText: 'A/SpW – Gl1' }),
  ).toBeDisabled();
  await expect(a).toContainText('A/SpW – Gl4');
  await a.click();
  await expect(page.getByTestId('prepared-route')).toContainText('A/SpW – Gl4');
  await expect(routes.getByRole('button')).toHaveCount(count);
  await expect(ground).toBeEnabled();
  await expect(ground).toHaveAttribute('aria-pressed', 'false');
  await expect(main).toHaveAttribute('aria-pressed', 'false');
  await expect(main).toBeDisabled();
  await expect(main).toContainText('VERSCHL.');
  await ground.click();
  await expect(ground).toHaveAttribute('aria-pressed', 'true');
  await expect(main).toHaveAttribute('aria-pressed', 'false');
  await expect(
    page.getByRole('button', { name: 'Signalhebel Sp3w umlegen', exact: true }),
  ).toBeDisabled();
  await main.click();
  await expect(main).toHaveAttribute('aria-pressed', 'true');
  await page
    .getByRole('button', { name: 'Stellwerkleiste schließen', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Tenderlok T 3', exact: true }),
  ).toBeVisible();
});

test('opening the interlocking keeps the camera, tabs and the focus button jump to the box, lever hover identifies the field equipment', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  const map = page.getByTestId('world-map');
  await ready(page);
  await page.getByRole('button', { name: 'Vergrößern', exact: true }).click();
  const camera = await cameraOf(page);
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await expect.poll(() => cameraOf(page)).toEqual(camera);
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
  await expect.poll(() => cameraOf(page)).not.toEqual(camera);
  const centered = async (x: number) => {
    const box = (await map.boundingBox())!;
    const [scale, tx] = (await cameraOf(page)).map(Number);
    return Math.abs(tx + x * scale - box.width / 2);
  };
  expect(await centered(1105)).toBeLessThan(2);
  const atFo = await cameraOf(page);
  await page.getByRole('button', { name: 'Vergrößern', exact: true }).click();
  await page
    .getByRole('button', { name: 'Zu Stellwerk Fo springen', exact: true })
    .click();
  await expect.poll(() => cameraOf(page)).toEqual(atFo);
  await page
    .getByRole('button', { name: 'Signalhebel F umlegen', exact: true })
    .hover();
  await expect(map).toHaveAttribute('data-hovered-lever', 'signal:F');
  await page
    .getByRole('button', { name: 'Stellwerkleiste schließen', exact: true })
    .click();
  await expect(map).toHaveAttribute('data-hovered-lever', '');
  await expect.poll(() => cameraOf(page)).toEqual(atFo);
});

test('interlocking levers and route switches keep their full height while a train runs (#17)', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  await ready(page);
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
  await selectVehicle(page, T3);
  await page
    .locator('.vehicle-details')
    .getByRole('button', { name: 'Fahrziel setzen', exact: true })
    .click();
  await dispatch(page, 680, 342);
  await expect
    .poll(async () =>
      Number.parseFloat(await page.getByTestId('speed').innerText()),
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
  await openInterlocking(page);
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
    routeRegion(page).getByRole('button').filter({ hasText: 'A/SpW – Gl2' }),
  ).toHaveAttribute('title', /W01 − .*umlegen|W01 −, W02 − umlegen/);
  await page.screenshot({
    path: test.info().outputPath('track-detection.png'),
  });
});

test('line block field in Bw shows permission and requests it from Westhafen (#2)', async ({
  page,
}) => {
  await openInterlocking(page);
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
  await openInterlocking(page);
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

test('the map canvas follows the layout when the interlocking dock opens and closes', async ({
  page,
}) => {
  await page.goto('/?fahrplan=aus');
  await ready(page);
  const sizes = () =>
    page.evaluate(() =>
      ['.map-area', '.world-view canvas'].map((selector) => {
        const r = document.querySelector(selector)!.getBoundingClientRect();
        return `${Math.round(r.width)}x${Math.round(r.height)}`;
      }),
    );
  const same = async () => {
    const [area, canvas] = await sizes();
    return area === canvas;
  };
  await expect.poll(same).toBe(true);
  await page.getByRole('button', { name: 'Stellwerke', exact: true }).click();
  await expect.poll(same).toBe(true);
  await page
    .getByRole('button', { name: 'Stellwerkleiste schließen', exact: true })
    .click();
  await expect.poll(same).toBe(true);
});
