import { expect, it } from 'vitest';
import { filterScenes, sceneGroup } from '../../src/ui/app/scene-filter';

const entry = (id: string, kind: string) => {
  const title = { name: 'Testebene', kind };
  return { id, title, group: sceneGroup(id, title) };
};
const entries = [
  entry('e2e-wagen-g', 'E2E · G 10 · Varianten und Zugverband'),
  entry('wagen-cc', 'CC, ABC4 und AB4 · Varianten und Zugverband'),
  entry('e2e-testgleis', 'E2E · Weiche · Signale · Stellwerk'),
  entry('p8-gerade', 'P 8 auf gerader Strecke'),
];

it('ordnet Ebenen Gruppen zu und sortiert ohne E2E-Vorsatz', () => {
  expect(entries.map((e) => e.group)).toEqual([
    'wagen',
    'wagen',
    'e2e',
    'sicht',
  ]);
  expect(
    filterScenes(entries, '', ['wagen', 'sicht', 'e2e']).map((e) => e.id),
  ).toEqual(['wagen-cc', 'e2e-wagen-g', 'p8-gerade', 'e2e-testgleis']);
});

it('blendet abgewählte Gruppen aus und sucht über Name, Titel und Kennung', () => {
  expect(filterScenes(entries, '', ['sicht']).map((e) => e.id)).toEqual([
    'p8-gerade',
  ]);
  expect(
    filterScenes(entries, 'zugverband g 10', ['wagen']).map((e) => e.id),
  ).toEqual(['e2e-wagen-g']);
  expect(filterScenes(entries, 'testgleis', ['wagen', 'sicht'])).toEqual([]);
});
