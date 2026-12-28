import { readdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url);
const suites = {
  e2e: { folders: ['tests/e2e'], suffix: '.spec.ts', fallback: 30 },
  logic: {
    folders: ['tests/unit', 'tests/integration'],
    suffix: '.test.ts',
    fallback: 1,
  },
};

export function testFiles(suite) {
  const { folders, suffix } = suites[suite];
  return folders
    .flatMap((folder) =>
      readdirSync(new URL(folder, root), { recursive: true }).map(
        (file) => `${folder}/${file.replaceAll('\\', '/')}`,
      ),
    )
    .filter((file) => file.endsWith(suffix))
    .sort();
}

export function durations() {
  return JSON.parse(
    readFileSync(new URL('tests/durations.json', root), 'utf8'),
  );
}

export function distribute(files, seconds, count, fallback) {
  const shards = Array.from({ length: count }, () => ({ total: 0, files: [] }));
  const weighted = files.map((file) => [file, seconds[file] ?? fallback]);
  weighted.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  for (const [file, weight] of weighted) {
    const shard = shards.reduce((a, b) => (b.total < a.total ? b : a));
    shard.total += weight;
    shard.files.push(file);
  }
  return shards;
}

export function shardFiles(suite, index, count) {
  if (!suites[suite] || !(index >= 1 && index <= count))
    throw Error(`Unbekannte Testgruppe: ${suite} ${index}/${count}`);
  const { fallback } = suites[suite];
  const shards = distribute(testFiles(suite), durations(), count, fallback);
  return shards[index - 1].files;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [suite, shard = ''] = process.argv.slice(2);
  const [index, count] = shard.split('/').map(Number);
  console.log(shardFiles(suite, index, count).join('\n'));
}
