import type { Network } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { testgleisState } from '../../src/test-levels/levels/e2e-testgleis';
import { signalName } from '../../src/shared/signal-labels';
import { switchLabel } from '../../src/shared/switch-labels';
import { setViewAngle } from '../../src/rendering/modular/assembly';
import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

export async function ready(page: Page) {
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-camera-scale',
    /^[0-9]+(?:\.[0-9]+)?$/,
    { timeout: 60000 },
  );
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-rendered-frames',
    /^[1-9][0-9]*$/,
    { timeout: 60000 },
  );
}

async function camera(page: Page) {
  const map = page.getByTestId('world-map');
  const names = ['scale', 'x', 'y'].map((n) => `data-camera-${n}`);
  const values = await Promise.all(
    [...names, 'data-follow', 'data-follow-moving', 'data-camera-turning'].map(
      (name) => map.getAttribute(name),
    ),
  );
  if (values[4] === 'true' || values[5] === 'true') return 'moving';
  return values
    .map((v, i) => (i && i < 3 ? Math.round(Number(v)) : v))
    .join('/');
}

export async function steadyCamera(page: Page) {
  let last = '';
  await expect
    .poll(
      async () => {
        const now = await camera(page);
        const steady = now === last && now !== 'moving';
        last = now;
        return steady;
      },
      { intervals: [150] },
    )
    .toBe(true);
}

export async function mapXY(
  page: Page,
  x: number,
  y: number,
): Promise<[number, number]> {
  const map = page.getByTestId('world-map');
  const box = (await map.boundingBox())!;
  const [scale, tx, ty, turn, squash] = await Promise.all(
    ['scale', 'x', 'y', 'turn', 'squash'].map(async (name) =>
      Number((await map.getAttribute(`data-camera-${name}`)) ?? '0'),
    ),
  );
  const c = Math.cos(turn),
    s = Math.sin(turn);
  return [
    box.x + (x * c - y * s) * scale + tx,
    box.y + ((x * s + y * c) * scale + ty) * (squash || 1),
  ];
}

export async function syncView(page: Page) {
  const map = page.getByTestId('world-map');
  const [turn, tilt] = await Promise.all(
    ['turn', 'tilt'].map(async (name) =>
      Number(await map.getAttribute(`data-camera-${name}`)),
    ),
  );
  setViewAngle(turn, tilt);
}

export async function clickAtPointer(page: Page, x: number, y: number) {
  const canvas = page.getByTestId('world-map').locator('canvas');
  await steadyCamera(page);
  await expect
    .poll(async () => {
      await page.mouse.move(...(await mapXY(page, x, y)));
      return canvas.evaluate((el) => getComputedStyle(el).cursor);
    })
    .toBe('pointer');
  await page.mouse.down();
  await page.mouse.up();
}

function panKey(
  [sx, sy]: [number, number],
  box: { x: number; y: number; width: number; height: number },
) {
  const mx = box.width / 4,
    my = box.height / 4;
  if (sx < box.x + mx) return 'ArrowLeft';
  if (sx > box.x + box.width - mx) return 'ArrowRight';
  if (sy < box.y + my) return 'ArrowUp';
  if (sy > box.y + box.height - my) return 'ArrowDown';
  return null;
}

export async function reveal(page: Page, x: number, y: number) {
  const map = page.getByTestId('world-map');
  await page.evaluate(() => (document.activeElement as HTMLElement)?.blur());
  for (let i = 0; i < 60; i++) {
    await steadyCamera(page);
    const key = panKey(await mapXY(page, x, y), (await map.boundingBox())!);
    if (!key) return;
    await page.keyboard.press(key);
  }
}

export async function point(page: Page, x: number, y: number) {
  const map = page.getByTestId('world-map');
  await ready(page);
  await expect(map.locator('canvas')).toBeVisible();
  await reveal(page, x, y);
  await steadyCamera(page);
  const box = (await map.boundingBox())!;
  const [screenX, screenY] = await mapXY(page, x, y);
  expect(
    screenX,
    `Gleisziel ${x}/${y} muss innerhalb der Karte liegen`,
  ).toBeGreaterThan(box.x);
  expect(screenX).toBeLessThan(box.x + box.width);
  expect(screenY).toBeGreaterThan(box.y);
  expect(screenY).toBeLessThan(box.y + box.height);
  await page.mouse.click(screenX, screenY);
}

export async function openMenu(page: Page) {
  await page.getByRole('button', { name: 'Menü', exact: true }).click();
  const menu = page.getByRole('dialog', { name: 'Pausenmenü', exact: true });
  await expect(menu).toBeVisible();
  return menu;
}

export async function resumeFromMenu(page: Page) {
  await page.getByRole('button', { name: 'Fortsetzen', exact: true }).click();
  await expect(
    page.getByRole('dialog', { name: 'Pausenmenü', exact: true }),
  ).toHaveCount(0);
}

export async function openOptions(
  page: Page,
  tab: 'Ansicht' | 'Karte & Hilfen' | 'Stellwerk' | 'Tastatur' = 'Ansicht',
) {
  const menu = await openMenu(page);
  await menu.getByRole('button', { name: 'Optionen', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Optionen', exact: true });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('tab', { name: tab, exact: true }).click();
  return dialog;
}

export async function closeOptions(page: Page) {
  await page
    .getByRole('button', { name: 'Optionen schließen', exact: true })
    .click();
  await resumeFromMenu(page);
}

export async function setInterlockingMode(
  page: Page,
  mode: 'automatic' | 'manual',
) {
  await openOptions(page, 'Stellwerk');
  const select = page.getByLabel('Stellwerksbedienung', { exact: true });
  if (await select.isEnabled()) await select.selectOption(mode);
  await closeOptions(page);
}

export async function dispatch(page: Page, x: number, y: number) {
  await setInterlockingMode(page, 'automatic');
  await point(page, x, y);
  const resume = page.getByRole('button', {
    name: 'Simulation fortsetzen',
    exact: true,
  });
  if (await resume.isVisible()) await resume.click();
}

function equipmentName(
  network: Network,
  kind: 'signal' | 'switch',
  id: string,
) {
  return kind === 'signal' ? signalName(network, id) : switchLabel(network, id);
}

async function openEquipment(
  page: Page,
  kind: 'signal' | 'switch',
  id: string,
) {
  const network = await page
    .getByTestId('world-map')
    .getAttribute('data-test-level');
  const n =
    network === 'e2e-testgleis'
      ? testgleisState().network
      : createWorld().network;
  const name = equipmentName(n, kind, id);
  await page.keyboard.press('b');
  const lever = page.getByRole('button', {
    name: `${kind === 'signal' ? 'Signalhebel' : 'Hebel'} ${name} umlegen`,
    exact: true,
  });
  const boxes = page
    .getByRole('navigation', { name: 'Örtliche Stellwerke' })
    .getByRole('button');
  for (let i = 0; !(await lever.isVisible()) && i < (await boxes.count()); i++)
    await boxes.nth(i).click();
  await lever.locator('..').click({ button: 'right' });
}

export async function openSwitch(page: Page, id: string) {
  await openEquipment(page, 'switch', id);
}

export async function openSwitchW01(page: Page) {
  await openSwitch(page, 'W01');
}

export async function openSignal(page: Page, id: string) {
  await openEquipment(page, 'signal', id);
}

export async function openSignalA(page: Page) {
  await openSignal(page, 'A');
}

export async function selectVehicle(
  page: Page,
  number: string,
  { follow = true }: { follow?: boolean } = {},
) {
  await pickVehicle(page, number);
  if (!follow) return;
  const toggle = page.getByTestId('follow-toggle');
  if ((await toggle.getAttribute('aria-pressed')) !== 'true')
    await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
}

async function pickVehicle(page: Page, number: string) {
  const inspector = page.locator('.inspector');
  const text = async () =>
    (await inspector.count()) ? ((await inspector.textContent()) ?? '') : '';
  for (let i = 0; i < 8; i++) {
    const before = await text();
    await page.keyboard.press('n');
    await expect
      .poll(text, { timeout: 5000 })
      .not.toBe(before)
      .catch(() => undefined);
    if ((await text()).includes(number)) return;
  }
  await expect(inspector).toContainText(number);
}

export const T3 = 'T 3 · 6101';

export async function openTestLevel(page: Page, level: string, scenery = true) {
  await page.goto(
    `/spiel.html?testebene=${level}${scenery ? '' : '&kulisse=aus'}`,
  );
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-test-level',
    level,
    { timeout: 30000 },
  );
  await ready(page);
}

export async function saveCurrent(page: Page) {
  const menu = await openMenu(page);
  await menu.getByRole('button', { name: 'Speichern', exact: true }).click();
  await expect(menu.locator('.menu-note')).toContainText('gespeichert');
  await resumeFromMenu(page);
}

export async function loadSaved(page: Page) {
  await ready(page);
  const menu = await openMenu(page);
  const load = menu.getByRole('button', { name: 'Laden', exact: true });
  await expect(load).toBeEnabled();
  await load.click();
  await expect(
    page.getByRole('dialog', { name: 'Pausenmenü', exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('status', { name: 'Ladebildschirm' }),
  ).toHaveCount(0);
}

export async function runShunter(page: Page) {
  const resume = page.getByRole('button', {
    name: 'Simulation fortsetzen',
    exact: true,
  });
  if (await resume.count()) await resume.click();
  await page.getByRole('button', { name: '8×', exact: true }).click();
}

export async function shunterDone(page: Page) {
  await expect(page.getByTestId('world-map')).not.toHaveAttribute(
    'data-shunters',
    /:(walk|duck|couple|climb|stand)(,|$)/,
    { timeout: 60000 },
  );
}

export async function pauseGame(page: Page) {
  const pause = page.getByRole('button', {
    name: 'Simulation pausieren',
    exact: true,
  });
  if (await pause.count()) await pause.click();
  await expect(
    page.getByRole('button', { name: 'Simulation fortsetzen', exact: true }),
  ).toBeVisible();
}

export async function resumeGame(page: Page) {
  const resume = page.getByRole('button', {
    name: 'Simulation fortsetzen',
    exact: true,
  });
  if (await resume.count()) await resume.click();
}
