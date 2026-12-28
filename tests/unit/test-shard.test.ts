import { describe, expect, it } from 'vitest';
import {
  distribute,
  durations,
  shardFiles,
  testFiles,
} from '../../scripts/test-shard.mjs';

const suites = [
  ['e2e', 6],
  ['logic', 4],
] as const;

describe('test shards', () => {
  it.each(suites)(
    'runs every %s file in exactly one of %i jobs',
    (suite, n) => {
      const files = testFiles(suite);
      expect(files.length).toBeGreaterThan(50);
      const jobs = Array.from({ length: n }, (_, i) =>
        shardFiles(suite, i + 1, n),
      );
      expect(jobs.flat().sort()).toEqual(files);
    },
  );

  it('fills the shortest job first and gives unknown files the fallback', () => {
    const jobs = distribute(['a', 'b', 'c', 'new'], { a: 9, b: 5, c: 3 }, 2, 4);
    expect(jobs).toEqual([
      { total: 12, files: ['a', 'c'] },
      { total: 9, files: ['b', 'new'] },
    ]);
  });

  it('knows no durations of removed files', () => {
    const files = [...testFiles('e2e'), ...testFiles('logic')];
    expect(files).toEqual(expect.arrayContaining(Object.keys(durations())));
  });

  it('rejects unknown jobs', () => {
    expect(() => shardFiles('e2e', 7, 6)).toThrow();
    expect(() => shardFiles('logic', 0, 4)).toThrow();
  });
});
