import { afterEach, expect, it, vi } from 'vitest';
import { sceneryEnabled } from '../../src/rendering/scene-mode';

afterEach(() => vi.unstubAllGlobals());

it('keeps the scenery on unless the URL switches it off', () => {
  for (const [search, enabled] of [
    ['', true],
    ['?fahrplan=aus', true],
    ['?kulisse=an', true],
    ['?kulisse=aus&fahrplan=aus', false],
  ] as const) {
    vi.stubGlobal('window', { location: { search } });
    expect(sceneryEnabled()).toBe(enabled);
  }
});
