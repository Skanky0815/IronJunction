import { describe, expect, it } from 'vitest';
import { testLevels } from '../../src/test-levels/levels';
import { testLevelTitle } from '../../src/test-levels/catalog';

const specs = Object.values(
  import.meta.glob<string>('../e2e/*.ts', {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
);
const ids = testLevels().map((level) => level.id);

const usedByE2e = (id: string) =>
  specs.some(
    (spec) =>
      spec.includes(`'${id}'`) ||
      spec.includes(`levels/${id}'`) ||
      new RegExp(`testebene=${id}(?![a-z0-9-])`).test(spec),
  );

describe('E2E marking of test levels', () => {
  it.each(ids)('%s carries e2e exactly when Playwright uses it', (id) => {
    expect(id.startsWith('e2e-')).toBe(usedByE2e(id));
  });

  it.each(ids)('%s shows E2E in the scene picker when marked', (id) => {
    const kind = testLevelTitle(id)!.kind;
    expect(kind.startsWith('E2E · ')).toBe(id.startsWith('e2e-'));
  });
});
