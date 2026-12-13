import { afterEach, expect, it, vi } from 'vitest';
import { gpuActive } from '../../src/rendering/gpu/gpu-routing';
import { layoutProgress } from '../../src/rendering/layout-progress';

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function slowLayout() {
  vi.useFakeTimers();
  let time = 0;
  vi.spyOn(performance, 'now').mockImplementation(() => time);
  const scopes: boolean[] = [];
  function* steps() {
    yield false;
    for (let i = 0; i < 4; i++) {
      scopes.push(gpuActive());
      time += 10;
      yield true;
    }
  }
  return { progress: layoutProgress(steps()), scopes };
}

it('baut zwischen zwei Bildern weiter und wartet ohne Timer auf die Drahtzüge', () => {
  const { progress, scopes } = slowLayout();
  expect(progress.poll()).toBe('waiting');
  vi.runAllTimers();
  expect(scopes).toEqual([]);
  expect(progress.poll()).toBe('drawing');
  expect(scopes).toEqual([true]);
  expect(progress.poll()).toBe('waiting');
  vi.runAllTimers();
  expect(scopes).toEqual([true, true, true, true]);
  expect(gpuActive()).toBe(false);
  expect(progress.poll()).toBe('complete');
});

it('beendet die Hintergrundarbeit beim Abbau der Karte', () => {
  const { progress, scopes } = slowLayout();
  progress.poll();
  progress.poll();
  progress.cancel();
  vi.runAllTimers();
  expect(scopes).toEqual([true]);
});
