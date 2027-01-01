import { findTestLevel, testLevels } from './levels';
import { expressScene } from './express-scenes';
import { isForestScene } from './forest-connection';
import type { SceneTitle, TestLevel } from './kit';

export type { SceneTitle };

export const E2E_PREFIX = 'e2e-';

function shownTitle(level: TestLevel): SceneTitle {
  if (!level.id.startsWith(E2E_PREFIX)) return level.title;
  return { ...level.title, kind: `E2E · ${level.title.kind}` };
}

export function testLevelTitles(): [string, SceneTitle][] {
  return testLevels().map((level) => [level.id, shownTitle(level)]);
}

export function testLevelTitle(id: string) {
  if (isForestScene(id))
    return {
      name: id === 'region-waldbahn-wende' ? 'Kleinwalde' : 'Lindenau',
      kind: 'Waldbahn · Anschluss und Lokumlauf',
    };
  const scene = expressScene(id);
  if (scene)
    return {
      name: scene.west ? 'Rosenburg' : 'Westhafen',
      kind: scene.districts
        ? 'D-Zug · Nachbarbezirke'
        : 'Regionalbetrieb · D-Zug',
    };
  if (id === 'region-dg' || id === 'region-dg-kohle')
    return {
      name: 'Falkenried',
      kind: 'Regionalbetrieb · Durchgangsgüterzüge',
    };
  if (id === 'region-holz')
    return { name: 'Falkenried', kind: 'Regionalbetrieb · Holzfahrt' };
  const level = findTestLevel(id);
  return level && shownTitle(level);
}
