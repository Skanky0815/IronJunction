import { execFileSync } from 'node:child_process';
import { appendFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const SEMVER = /^v(\d+)\.(\d+)\.(\d+)$/;
const HEADER = /^(\w+)(?:\([^)]*\))?(!)?:\s*(.+)$/;
const SECTIONS = [
  ['feat', 'Neu'],
  ['fix', 'Behoben'],
  ['perf', 'Schneller'],
  ['other', 'Sonstiges'],
];
const HIDDEN = new Set(['chore', 'ci', 'build', 'test', 'style']);
const BUMPS = ['patch', 'minor', 'major'];

export function latestVersion(tags) {
  return tags
    .map((tag) => tag.trim().match(SEMVER))
    .filter(Boolean)
    .map((m) => [Number(m[1]), Number(m[2]), Number(m[3])])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2])
    .at(-1);
}

export function nextVersion(current, bump) {
  const [major, minor, patch] = current ?? [0, 0, 0];
  if (bump === 'major') return [major + 1, 0, 0];
  if (bump === 'minor') return [major, minor + 1, 0];
  if (bump === 'patch') return [major, minor, patch + 1];
  throw new Error(`Unknown bump "${bump}", expected patch, minor or major`);
}

export const format = (version) => version.join('.');

export function parseCommit({ subject, body = '' }) {
  const match = subject.match(HEADER);
  const breaking = !!match?.[2] || /^BREAKING[ -]CHANGE:/m.test(body);
  if (!match) return { type: 'other', text: subject, breaking };
  return { type: match[1].toLowerCase(), text: match[3], breaking };
}

export function bumpFor(commits) {
  const parsed = commits.map(parseCommit);
  if (parsed.some((c) => c.breaking)) return 'major';
  if (parsed.some((c) => c.type === 'feat')) return 'minor';
  return 'patch';
}

function section(type) {
  return SECTIONS.some(([key]) => key === type) ? type : 'other';
}

export function releaseNotes(commits) {
  const parsed = commits.map(parseCommit).filter((c) => !HIDDEN.has(c.type));
  const blocks = SECTIONS.map(([key, title]) => {
    const lines = parsed
      .filter((c) => section(c.type) === key)
      .map((c) => `- ${c.breaking ? '**Achtung:** ' : ''}${c.text}`);
    return lines.length ? `### ${title}\n\n${lines.join('\n')}` : '';
  });
  return `${blocks.filter(Boolean).join('\n\n')}\n`;
}

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8' });
}

function commitsSince(previous, head) {
  const range = previous ? `${previous}..${head}` : head;
  return git('log', '--no-merges', '--format=%s%x1f%b%x1e', range)
    .split('\x1e')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const [subject, body] = entry.split('\x1f');
      return { subject: subject.trim(), body: (body ?? '').trim() };
    });
}

function chooseBump(requested, commits) {
  if (BUMPS.includes(requested)) return requested;
  if (requested && requested !== 'auto')
    throw new Error(`Unknown bump "${requested}"`);
  return bumpFor(commits);
}

function main() {
  const [requested = 'auto', notesFile = 'notes.md'] = process.argv.slice(2);
  const current = latestVersion(git('tag', '--list', 'v*').split('\n'));
  const previous = current ? `v${format(current)}` : '';
  const commits = commitsSince(previous, process.env.GITHUB_SHA || 'HEAD');
  if (!commits.length) throw new Error(`No commits since ${previous}`);
  const bump = chooseBump(requested, commits);
  const next = format(nextVersion(current, bump));
  writeFileSync(notesFile, releaseNotes(commits));
  const lines = [`version=${next}`, `tag=v${next}`, `bump=${bump}`];
  if (process.env.GITHUB_OUTPUT)
    appendFileSync(process.env.GITHUB_OUTPUT, `${lines.join('\n')}\n`);
  console.log(lines.join('\n'));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
