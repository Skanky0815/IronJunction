import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

const appPatterns = [
  /^src\//,
  /^tests\/e2e\//,
  /^tests\/helpers\//,
  /^tests\/durations\.json$/,
  /^[^/]+\.html$/,
  /^package\.json$/,
  /^pnpm-lock\.yaml$/,
  /^pnpm-workspace\.yaml$/,
  /^vite\.config\.ts$/,
  /^playwright\.config\.ts$/,
  /^tsconfig\.json$/,
  /^\.github\/workflows\//,
  /^scripts\/(ci-changes|test-shard)\.mjs$/,
];

function changedFiles(base) {
  if (!base || /^0+$/.test(base)) return null;
  try {
    const output = execFileSync('git', ['diff', '--name-only', base, 'HEAD'], {
      encoding: 'utf8',
    });
    return output.split('\n').filter(Boolean);
  } catch {
    return null;
  }
}

const files = changedFiles(process.env.BASE);
const app =
  files === null || files.some((f) => appPatterns.some((p) => p.test(f)));
const linked = app || files.some((f) => /^server\//.test(f));
console.log(
  files === null
    ? 'Vergleichsbasis fehlt: alle Prüfungen laufen.'
    : `${files.length} geänderte Dateien, App betroffen: ${app}, Mehrspieler betroffen: ${linked}`,
);
if (process.env.GITHUB_OUTPUT)
  appendFileSync(process.env.GITHUB_OUTPUT, `app=${app}\nlinked=${linked}\n`);
