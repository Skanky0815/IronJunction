import { describe, expect, it } from 'vitest';
import {
  bumpFor,
  format,
  latestVersion,
  nextVersion,
  parseCommit,
  releaseNotes,
} from '../../scripts/release-version.mjs';

describe('release version', () => {
  it('takes the highest semantic version tag and ignores others', () => {
    const tags = ['v0.9.0', 'v0.15.5', 'v0.16.0', 'v0.2.10', 'nightly', ''];
    expect(latestVersion(tags)).toEqual([0, 16, 0]);
  });

  it('compares numerically, not as text', () => {
    expect(latestVersion(['v0.9.9', 'v0.10.0'])).toEqual([0, 10, 0]);
  });

  it('bumps patch, minor and major and resets the lower parts', () => {
    expect(format(nextVersion([0, 16, 3], 'patch'))).toBe('0.16.4');
    expect(format(nextVersion([0, 16, 3], 'minor'))).toBe('0.17.0');
    expect(format(nextVersion([0, 16, 3], 'major'))).toBe('1.0.0');
  });

  it('starts from 0.0.0 without tags and rejects unknown bumps', () => {
    expect(format(nextVersion(latestVersion([]), 'minor'))).toBe('0.1.0');
    expect(() => nextVersion([1, 0, 0], 'huge')).toThrow();
  });
});

describe('conventional commits', () => {
  it('reads type, scope, text and breaking marks', () => {
    expect(parseCommit({ subject: 'feat(steam): add drain cocks' })).toEqual({
      type: 'feat',
      text: 'add drain cocks',
      breaking: false,
    });
    expect(parseCommit({ subject: 'fix!: reject old saves' }).breaking).toBe(
      true,
    );
    expect(
      parseCommit({ subject: 'refactor: x', body: 'BREAKING CHANGE: y' })
        .breaking,
    ).toBe(true);
    expect(parseCommit({ subject: 'Draw steam' }).type).toBe('other');
  });

  it('derives the version step from the strongest commit', () => {
    expect(bumpFor([{ subject: 'fix: a' }, { subject: 'Draw b' }])).toBe(
      'patch',
    );
    expect(bumpFor([{ subject: 'fix: a' }, { subject: 'feat: b' }])).toBe(
      'minor',
    );
    expect(bumpFor([{ subject: 'feat: a' }, { subject: 'perf!: b' }])).toBe(
      'major',
    );
  });

  it('groups the notes and leaves out housekeeping', () => {
    const notes = releaseNotes([
      { subject: 'feat: steam and smoke' },
      { subject: 'fix(map): lamp behind loco' },
      { subject: 'perf: instance trees' },
      { subject: 'chore: bump deps' },
      { subject: 'ci: cache pnpm' },
      { subject: 'docs: explain release' },
      { subject: 'Old style title' },
    ]);
    expect(notes).toBe(
      [
        '### Neu',
        '',
        '- steam and smoke',
        '',
        '### Behoben',
        '',
        '- lamp behind loco',
        '',
        '### Schneller',
        '',
        '- instance trees',
        '',
        '### Sonstiges',
        '',
        '- explain release',
        '- Old style title',
        '',
      ].join('\n'),
    );
  });
});
