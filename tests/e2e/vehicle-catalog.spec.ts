import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { mapXY, openTestLevel, point, steadyCamera } from './helpers';
import { project, setViewAngle } from '../../src/rendering/modular/assembly';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { vehicleKind } from '../../src/rendering/vehicle-kinds';
import { LAB_CATALOGUE } from '../../src/review/asset-lab-catalogue';
import { levels as catalogLevels } from '../../src/test-levels/levels/e2e-fahrzeugkatalog';
import type { GameState } from '../../src/shared/types';
import { hitPoints, vehicleTargets } from '../helpers/vehicle-targets';

const MAP_LEVELS = [
  'e2e-fahrzeuge-gueterwagen-a',
  'e2e-fahrzeuge-gueterwagen-b',
  'e2e-fahrzeuge-reisezug',
  'e2e-fahrzeuge-loks',
  'e2e-fahrzeuge-loks-tender',
  'e2e-fahrzeuge-loks-schnellzug',
  'e2e-fahrzeuge-personenzugloks',
  'e2e-fahrzeuge-s-und-t13',
];
const TURNED_LEVEL = 'e2e-fahrzeuge-loks-schnellzug';

function buildLevel(id: string) {
  const level = catalogLevels().find((l) => l.id === id);
  if (!level) throw Error('Unbekannte Testebene ' + id);
  return level.build();
}

async function turnAround(page: Page) {
  const map = page.getByTestId('world-map');
  const turn = async () => Number(await map.getAttribute('data-camera-turn'));
  const before = await turn();
  const button = page.getByRole('button', {
    name: 'Ansicht nach rechts drehen',
    exact: true,
  });
  for (let i = 0; i < 4; i++) {
    const last = await turn();
    await button.click();
    await expect.poll(turn).not.toBe(last);
    await expect(map).toHaveAttribute('data-camera-turning', 'false');
  }
  const delta = Math.abs((await turn()) - before) % (2 * Math.PI);
  expect(Math.abs(delta - Math.PI)).toBeLessThan(0.5);
}

async function projectFor(page: Page, at: { x: number; y: number; z: number }) {
  const map = page.getByTestId('world-map');
  const [turn, tilt] = await Promise.all(
    ['turn', 'tilt'].map(async (n) =>
      Number(await map.getAttribute(`data-camera-${n}`)),
    ),
  );
  setViewAngle(turn, tilt);
  return project(at);
}

async function selectAt(page: Page, at: { x: number; y: number; z: number }) {
  const { x, y } = await projectFor(page, at);
  const box = (await page.getByTestId('world-map').boundingBox())!;
  const [sx, sy] = await mapXY(page, x, y);
  const margin = Math.min(box.width, box.height) / 5;
  const inside =
    sx > box.x + margin &&
    sx < box.x + box.width - margin &&
    sy > box.y + margin &&
    sy < box.y + box.height - margin;
  if (!inside) return point(page, x, y);
  await page.mouse.click(sx, sy);
}

async function selectFirst(page: Page, s: GameState) {
  const [pose] = vehicleTargets(s);
  await selectAt(page, hitPoints(s, pose)[0]);
  const title = page.locator('.inspector .vehicle-title');
  await expect(title).toContainText(s.vehicles[pose.id].number);
  await expect(page.locator('.inspector .vehicle-preview')).toBeVisible();
  await page
    .getByRole('button', { name: 'Inspektor schließen', exact: true })
    .click();
  await expect(title).toHaveCount(0);
}

async function checkLevel(page: Page, id: string) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const s = buildLevel(id);
  await openTestLevel(page, id, false);
  await expect(page.getByTestId('world-map')).toHaveAttribute(
    'data-vehicle-model-count',
    String(renderVehiclePoses(s).filter((p) => !p.offstage).length),
  );
  await steadyCamera(page);
  await selectFirst(page, s);
  if (id === TURNED_LEVEL) {
    await turnAround(page);
    await steadyCamera(page);
    await selectFirst(page, s);
  }
  expect(errors, id).toEqual([]);
}

for (const id of MAP_LEVELS)
  test(`${id}: all vehicles are drawn and one is selectable`, async ({
    page,
  }) => {
    await checkLevel(page, id);
  });

test('the map takes clicks where the inspector was as soon as it closes', async ({
  page,
}) => {
  const id = 'e2e-fahrzeuge-loks-tender';
  const s = buildLevel(id);
  await openTestLevel(page, id, false);
  await steadyCamera(page);
  await selectAt(page, hitPoints(s, vehicleTargets(s)[0])[0]);
  await expect(page.locator('.inspector')).toBeVisible();
  const hit = await page.evaluate(async () => {
    const box = document.querySelector('.inspector')!.getBoundingClientRect();
    document.querySelector<HTMLElement>('.inspector-close')!.click();
    await Promise.resolve();
    return {
      open: !!document.querySelector('.inspector'),
      target: document.elementFromPoint(
        box.x + box.width / 4,
        box.y + box.height / 2,
      )?.tagName,
    };
  });
  expect(hit).toEqual({ open: false, target: 'CANVAS' });
});

function labRepresentatives() {
  const seen = new Set<string>();
  return Object.entries(LAB_CATALOGUE).filter(([name, d]) => {
    if (d.category !== 'vehicle') return false;
    const v = d.vehicle?.();
    const kind = d.object?.type ?? (v && vehicleKind(v)) ?? v?.model ?? name;
    const key = `${kind}:${v?.brakeCab ? 'cab' : 'plain'}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function previewAll(page: Page) {
  const state = page.locator('#preview-state');
  if (await state.isHidden()) return;
  const time = page.locator('#time');
  for (const value of await state
    .locator('option')
    .evaluateAll((o) => o.map((e) => (e as HTMLOptionElement).value))) {
    await state.selectOption(value);
    if (await time.isVisible())
      await time.fill(String(Number(await time.getAttribute('max')) / 2));
  }
}

const LAB_CHUNK = 12;
const representatives = labRepresentatives();
for (let start = 0; start < representatives.length; start += LAB_CHUNK) {
  const chunk = representatives.slice(start, start + LAB_CHUNK);
  test(`asset lab places and animates vehicles ${chunk[0][0]} … ${chunk.at(-1)![0]}`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(`${e.message}`));
    await page.goto('/asset-lab.html');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-lab-ready', 'true');
    const count = Number(await html.getAttribute('data-asset-count'));
    for (const [key] of chunk) {
      await page.getByLabel('Objekt suchen', { exact: true }).fill(key);
      await page
        .getByRole('button', { name: 'Objekt platzieren', exact: true })
        .click();
      await expect(html, key).toHaveAttribute(
        'data-asset-count',
        String(count + 1),
      );
      await previewAll(page);
      expect(errors, key).toEqual([]);
      await page
        .getByRole('button', { name: 'Entfernen', exact: true })
        .click();
      await expect(html).toHaveAttribute('data-asset-count', String(count));
    }
  });
}

test('landing page draws a portrait for every goods wagon card without a worker', async ({
  page,
}) => {
  const workers: string[] = [];
  page.on('worker', (worker) => workers.push(worker.url()));
  await page.goto('/');
  await page.getByRole('button', { name: 'Güterwagen', exact: true }).click();
  const cards = page.locator('.landing-fleet-card');
  await expect(cards.first()).toBeVisible();
  for (const card of await cards.all()) {
    await card.scrollIntoViewIfNeeded();
    await expect(
      card.getByRole('img', { name: /Seitenansicht/ }).locator('canvas'),
    ).toBeVisible();
  }
  expect(workers).toEqual([]);
});
