import type { SceneTitle } from '../../test-levels/catalog';
import { E2E_PREFIX } from '../../test-levels/catalog';

export type SceneGroup = 'wagen' | 'sicht' | 'e2e';
export type SceneEntry = { id: string; title: SceneTitle; group: SceneGroup };

export const SCENE_GROUPS: [SceneGroup, string][] = [
  ['wagen', 'Wagenbauarten'],
  ['sicht', 'Sichtprüfung'],
  ['e2e', 'E2E-Tests'],
];

export function sceneGroup(id: string, title: SceneTitle): SceneGroup {
  if (title.kind.endsWith('Varianten und Zugverband')) return 'wagen';
  return id.startsWith(E2E_PREFIX) ? 'e2e' : 'sicht';
}

function matches(entry: SceneEntry, words: string[]) {
  const text =
    `${entry.id} ${entry.title.name} ${entry.title.kind}`.toLowerCase();
  return words.every((w) => text.includes(w));
}

const sortKey = (e: SceneEntry) => e.title.kind.replace(/^E2E · /, '');

export function filterScenes(
  entries: SceneEntry[],
  query: string,
  groups: SceneGroup[],
) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return entries
    .filter((e) => groups.includes(e.group) && matches(e, words))
    .sort((a, b) => sortKey(a).localeCompare(sortKey(b), 'de'));
}
